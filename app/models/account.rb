class Account < ApplicationRecord
  devise :database_authenticatable, :rememberable, :validatable, :lockable

  has_many :adventures, dependent: :destroy
  has_many :plans, dependent: :destroy

  validates :name, presence: true
end
