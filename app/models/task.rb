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
  validate :goal_and_event_belong_to_user

  scope :pending, -> { where(status: "pending") }

  private

  def goal_and_event_belong_to_user
    errors.add(:goal, "must belong to the same user") if goal && goal.user_id != user_id
    errors.add(:event, "must belong to the same user") if event && event.user_id != user_id
  end
end
