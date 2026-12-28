class Adventure < ApplicationRecord
  belongs_to :account

  has_one_attached :route
  has_many_attached :photos
  has_many_attached :movies

  enum :discipline, { bike: 0, foot: 1 }

  validates :name, :start_date, :discipline, presence: true
  validates :distance, :elevation_gain, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :duration_seconds, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
end
