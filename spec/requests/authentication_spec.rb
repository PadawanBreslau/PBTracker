require "rails_helper"

RSpec.describe "Account access", type: :request do
  let!(:account) { Account.create!(name: "Ala", email: "ala@example.test", password: "password123") }

  it "redirects private pages to login and rejects unauthenticated API requests" do
    [ "/", "/map", "/plans", "/plans/1" ].each do |path|
      get path
      expect(response).to redirect_to("/login")
    end
    get "/api/v1/adventures", headers: { "ACCEPT" => "application/json" }
    expect(response).to have_http_status(:unauthorized)
    get "/api/v1/stats", headers: { "ACCEPT" => "application/json" }
    expect(response).to have_http_status(:unauthorized)
  end

  it "authenticates at /login and locks an account for 15 minutes after three failures" do
    3.times { post "/login", params: { account: { email: account.email, password: "incorrect" } } }
    expect(account.reload).to be_access_locked
    expect(account.failed_attempts).to eq(3)

    post "/login", params: { account: { email: account.email, password: "password123" } }
    expect(response).not_to redirect_to("/")
    travel 15.minutes + 1.second do
      post "/login", params: { account: { email: account.email, password: "password123" } }
      expect(response).to redirect_to("/")
    end
  end

  it "does not expose public registration or Active Storage file URLs" do
    expect(Rails.application.routes.url_helpers).not_to respond_to(:new_account_registration_path)
    expect(Rails.application.routes.url_helpers).not_to respond_to(:rails_blob_path)
  end
end
