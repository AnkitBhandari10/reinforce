class Task < ApplicationRecord
  belongs_to :user
  belongs_to :goal, optional: true
  belongs_to :event, optional: true
end
