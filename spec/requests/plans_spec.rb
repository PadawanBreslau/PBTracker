require "rails_helper"

RSpec.describe "Plans API and pages", type: :request do
  include Devise::Test::IntegrationHelpers

  let(:account) { Account.create!(name: "Ala", email: "ala@example.test", password: "password123") }
  let(:other) { Account.create!(name: "Jan", email: "jan@example.test", password: "password123") }

  before { sign_in account }

  it "creates wishlist plans and imports a GPX without overwriting scheduled dates" do
    post "/api/v1/plans", params: { plan: { name: "Weekend ride", discipline: "bike" } }
    expect(response).to have_http_status(:created)
    id = response.parsed_body["id"]
    expect(response.parsed_body["start_date"]).to be_nil

    patch "/api/v1/plans/#{id}", params: { plan: { start_date: "2027-07-01",
                                                    route: fixture_file_upload("sample_route.gpx", "application/gpx+xml") } }
    expect(response).to have_http_status(:ok)
    expect(response.parsed_body["start_date"]).to eq("2027-07-01")
    expect(response.parsed_body["elevation_gain"].to_f).to eq(30)
    expect(response.parsed_body["track_points"].first.size).to eq(3)
    get "/plans/#{id}"
    expect(response).to have_http_status(:ok)
  end

  it "prevents viewing another account's plan on the page" do
    plan = other.plans.create!(name: "Secret", discipline: :foot)
    get "/plans/#{plan.id}"
    expect(response).to have_http_status(:not_found)
  end

  it "prevents viewing another account's plan through the API" do
    plan = other.plans.create!(name: "Secret", discipline: :foot)
    get "/api/v1/plans/#{plan.id}", headers: { "ACCEPT" => "application/json" }
    expect(response).to have_http_status(:not_found)
  end

  it "prevents deleting another account's plan through the API" do
    plan = other.plans.create!(name: "Secret", discipline: :foot)
    delete "/api/v1/plans/#{plan.id}", headers: { "ACCEPT" => "application/json" }
    expect(response).to have_http_status(:not_found)
  end

  it "moves a planned route and its private file into the adventure log" do
    plan = account.plans.create!(name: "Finish this ride", discipline: :bike,
                                 start_date: Date.new(2027, 7, 1))
    plan.route.attach(fixture_file_upload("sample_route.gpx", "application/gpx+xml"))
    post "/api/v1/plans/#{plan.id}/complete"

    expect(response).to have_http_status(:created)
    expect(response.parsed_body["name"]).to eq("Finish this ride")
    expect(account.plans.exists?(plan.id)).to be(false)
    expect(account.adventures.last.route).to be_attached
  end
end
