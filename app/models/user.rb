class User < ApplicationRecord
  has_many :goals, dependent: :destroy
  has_many :events, dependent: :destroy
  has_many :tasks, dependent: :destroy

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, presence: true, uniqueness: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP }
end
