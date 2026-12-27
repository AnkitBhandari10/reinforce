require "test_helper"

class PlanBuilderTest < ActiveSupport::TestCase
  test "a task due tomorrow beats a more important one due next week" do
    today = Date.new(2027, 1, 4)
    essay = Task.new(title: "Essay", importance: 1, due_date: today + 1, times_missed: 0)
    project = Task.new(title: "Project", importance: 5, due_date: today + 7, times_missed: 0)

    plan = PlanBuilder.new(tasks: [ project, essay ], today: today).call

    assert_equal [ "Essay", "Project" ], plan.map(&:title)
  end

  test "between equal tasks, the one missed more often comes first" do
    today = Date.new(2027, 1, 4)
    reading = Task.new(title: "Reading", importance: 3, due_date: today + 3, times_missed: 0)
    quiz = Task.new(title: "Quiz", importance: 3, due_date: today + 3, times_missed: 2)

    plan = PlanBuilder.new(tasks: [ reading, quiz ], today: today).call

    assert_equal [ "Quiz", "Reading" ], plan.map(&:title)
  end
end
