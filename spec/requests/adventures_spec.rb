require "rails_helper"

RSpec.describe "Adventures API", type: :request do
  include Devise::Test::IntegrationHelpers

  let(:account) { Account.create!(name: "Ala", email: "ala@example.test", password: "password123") }
  let(:other) { Account.create!(name: "Jan", email: "jan@example.test", password: "password123") }
  let(:upload) { fixture_file_upload("sample_route.gpx", "application/gpx+xml") }

  before { sign_in account }

  it "imports GPX telemetry and only returns the current account's data" do
    other.adventures.create!(name: "Private", discipline: :foot, start_date: Date.current)
    post "/api/v1/adventures", params: { adventure: { name: "Morning ride", discipline: "bike", route: upload } }
    expect(response).to have_http_status(:created)
    data = response.parsed_body
    expect(data["distance"].to_f).to be > 0
    expect(data["elevation_gain"].to_f).to eq(30)
    expect(data["duration_seconds"]).to eq(600)
    expect(data["track_points"].first.size).to eq(3)
    expect(data["start_date"]).to eq("2026-06-01")

    get "/api/v1/adventures"
    expect(response.parsed_body.map { |entry| entry["name"] }).to eq([ "Morning ride" ])
    get "/api/v1/adventures/#{other.adventures.first.id}"
    expect(response).to have_http_status(:not_found)
  end

  it "does not save invalid uploads or allow owner reassignment" do
    post "/api/v1/adventures", params: { adventure: { name: "Bad", discipline: "bike", route: "invalid" } }
    expect(response).to have_http_status(:unprocessable_entity)
    expect(account.adventures.count).to eq(0)

    post "/api/v1/adventures", params: { adventure: { name: "Local", discipline: "foot",
                                                       start_date: Date.current, account_id: other.id } }
    expect(response).to have_http_status(:created)
    expect(account.adventures.last.account).to eq(account)
  end

  it "keeps attachments private to the adventure's owner" do
    adventure = account.adventures.create!(name: "Ride", discipline: :bike, start_date: Date.current)
    Tempfile.create([ "photo", ".gif" ]) do |file|
      file.binmode
      file.write(Base64.decode64("R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="))
      file.rewind
      post "/api/v1/adventures/#{adventure.id}/media",
           params: { photos: [ Rack::Test::UploadedFile.new(file.path, "image/gif") ] }
    end
    expect(response).to have_http_status(:created)
    attachment = response.parsed_body["photos"].first
    get attachment["url"]
    expect(response).to have_http_status(:ok)
    expect(response.media_type).to eq("image/gif")

    sign_out account
    sign_in other
    get attachment["url"], headers: { "ACCEPT" => "application/json" }
    expect(response).to have_http_status(:not_found)
  end
end
