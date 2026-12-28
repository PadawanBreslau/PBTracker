require "rails_helper"

RSpec.describe Plan, type: :model do
  let(:account) { Account.create!(name: "Ala", email: "ala@example.test", password: "password123") }

  it "permits a wishlist plan and validates scheduled date ranges" do
    plan = account.plans.new(name: "Coastal trail", discipline: :foot)
    expect(plan).to be_valid
    plan.start_date = Date.current
    plan.finish_date = Date.yesterday
    expect(plan).not_to be_valid
  end
end
