require "test_helper"

class TaskTest < ActiveSupport::TestCase
  setup do
    @task = tasks(:practice_problems)
  end

  test "the fixture is valid" do
    assert @task.valid?
  end

  test "requires a title" do
    @task.title = ""
    assert_not @task.valid?
    assert_includes @task.errors[:title], "can't be blank"
  end

  test "requires a due date" do
    @task.due_date = nil
    assert_not @task.valid?
  end

  test "importance must be between 1 and 5" do
    @task.importance = 0
    assert_not @task.valid?

    @task.importance = 6
    assert_not @task.valid?

    @task.importance = 5
    assert @task.valid?
  end

  test "minutes can be blank but not zero or negative" do
    @task.minutes = nil
    assert @task.valid?

    @task.minutes = 0
    assert_not @task.valid?
  end

  test "status must be pending or done" do
    @task.status = "someday"
    assert_not @task.valid?
    assert_includes @task.errors[:status], "is not included in the list"
  end

  test "new tasks start as pending with zero misses" do
    task = Task.new
    assert_equal "pending", task.status
    assert_equal 0, task.times_missed
  end

  test "goal and event are optional" do
    @task.goal = nil
    @task.event = nil
    assert @task.valid?
  end

  test "goal and event must belong to the same user" do
    @task.goal = goals(:run_5k)
    @task.event = events(:race_day)
    assert_not @task.valid?
    assert_includes @task.errors[:goal], "must belong to the same user"
    assert_includes @task.errors[:event], "must belong to the same user"
  end

  test "pending only returns tasks that are not done" do
    assert_equal [ tasks(:practice_problems) ], users(:ankit).tasks.pending.to_a
  end
end
