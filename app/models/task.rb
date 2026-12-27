class Task < ApplicationRecord
  STATUSES = %w[pending done].freeze

  belongs_to :user
  belongs_to :goal, optional: true
  belongs_to :event, optional: true

  validates :title, :due_date, presence: true
  validates :importance, numericality: { only_integer: true, in: 1..5 }
  validates :minutes, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :times_missed, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :status, inclusion: { in: STATUSES }

  scope :pending, -> { where(status: "pending") }
end
