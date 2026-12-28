class Plan < ApplicationRecord
  belongs_to :account

  has_one_attached :route

  enum :discipline, { bike: 0, foot: 1 }

  validates :name, :discipline, presence: true
  validates :distance, :elevation_gain, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :duration_seconds, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validate :finish_after_start

  private

  def finish_after_start
    return if finish_date.blank? || (start_date.present? && finish_date >= start_date)

    errors.add(:finish_date, "must be on or after the start date")
  end
end
