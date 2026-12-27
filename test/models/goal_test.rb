require "test_helper"

class GoalTest < ActiveSupport::TestCase
  test "requires a title" do
    goal = goals(:pass_calculus)
    goal.title = ""
    assert_not goal.valid?
  end

  test "deleting a goal keeps its tasks but unlinks them" do
    task = tasks(:practice_problems)
    goals(:pass_calculus).destroy

    assert Task.exists?(task.id)
    assert_nil task.reload.goal
  end
end
