require "rails_helper"

RSpec.describe Account, type: :model do
  it "requires a name and owns its adventures and plans" do
    account = described_class.create!(name: "Ala", email: "ala@example.test", password: "password123")
    account.adventures.create!(name: "Morning ride", discipline: :bike, start_date: Date.current)
    account.plans.create!(name: "Summer ride", discipline: :bike)

    expect(account.adventures.count).to eq(1)
    expect(account.plans.count).to eq(1)
    expect(described_class.new(email: "missing@example.test", password: "password123")).not_to be_valid
    expect { account.destroy! }.to change(Adventure, :count).by(-1).and change(Plan, :count).by(-1)
  end
end
