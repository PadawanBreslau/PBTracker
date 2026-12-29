require "rails_helper"

RSpec.describe AdventureStats do
  let(:account) { Account.create!(name: "Ala", email: "ala@example.test", password: "password123") }

  it "reports chronological personal bests for only the selected account and discipline" do
    account.adventures.create!(name: "New", start_date: Date.new(2026, 3, 1), discipline: :bike,
                               distance: 12, elevation_gain: 60)
    account.adventures.create!(name: "Old", start_date: Date.new(2026, 1, 1), discipline: :bike,
                               distance: 10, elevation_gain: 100)
    account.adventures.create!(name: "Short", start_date: Date.new(2026, 2, 1), discipline: :bike,
                               distance: 5, elevation_gain: 40)
    account.adventures.create!(name: "Walk", start_date: Date.new(2026, 4, 1), discipline: :foot,
                               distance: 30, elevation_gain: 200)
    other = Account.create!(name: "Jan", email: "jan@example.test", password: "password123")
    other.adventures.create!(name: "Private", start_date: Date.new(2026, 5, 1), discipline: :bike,
                             distance: 100, elevation_gain: 500)

    expect(described_class.new(account, discipline: "bike").as_json[:progression]).to eq([
      { date: "2026-01-01", distance: 10.0, elevation_gain: 100 },
      { date: "2026-02-01", distance: 10.0, elevation_gain: 100 },
      { date: "2026-03-01", distance: 12.0, elevation_gain: 100 }
    ])
    expect(described_class.new(account, discipline: "foot").as_json[:progression]).to eq([
      { date: "2026-04-01", distance: 30.0, elevation_gain: 200 }
    ])
  end

  it "returns no progression for an empty diary" do
    expect(described_class.new(account).as_json[:progression]).to eq([])
  end
end
