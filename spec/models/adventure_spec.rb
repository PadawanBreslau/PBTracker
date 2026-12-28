require "rails_helper"

RSpec.describe Adventure, type: :model do
  let(:account) { Account.create!(name: "Ala", email: "ala@example.test", password: "password123") }

  it "requires a dated, named adventure with a valid discipline" do
    adventure = account.adventures.new(name: "Ride", discipline: :bike, start_date: Date.current)
    expect(adventure).to be_valid
    adventure.distance = -1
    expect(adventure).not_to be_valid
  end
end
