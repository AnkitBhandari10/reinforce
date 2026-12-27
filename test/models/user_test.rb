require "test_helper"

class UserTest < ActiveSupport::TestCase
  test "requires a valid email" do
    assert_not User.new(email: "").valid?
    assert_not User.new(email: "not-an-email").valid?
    assert User.new(email: "new@example.com").valid?
  end

  test "email is cleaned up before saving" do
    user = User.create!(email: "  New@Example.COM ")
    assert_equal "new@example.com", user.email
  end

  test "email must be unique, ignoring case" do
    duplicate = User.new(email: "ANKIT@example.com")
    assert_not duplicate.valid?
    assert_includes duplicate.errors[:email], "has already been taken"
  end

  test "has many tasks, goals and events" do
    ankit = users(:ankit)
    assert_equal 2, ankit.tasks.count
    assert_equal [ goals(:pass_calculus) ], ankit.goals.to_a
    assert_equal [ events(:calculus_exam) ], ankit.events.to_a
  end

  test "deleting a user deletes their tasks" do
    assert_difference("Task.count", -2) do
      users(:ankit).destroy
    end
  end
end
