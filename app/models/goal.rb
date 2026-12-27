class Goal < ApplicationRecord
  belongs_to :user
  has_many :tasks, dependent: :nullify

  validates :title, presence: true
end
