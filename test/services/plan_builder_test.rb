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

  test "for(user) plans only that user's pending tasks, in order" do
    today = Date.new(2027, 1, 4)
    ankit = users(:ankit)
    essay = ankit.tasks.create!(title: "Essay", importance: 2, due_date: today + 1)

    plan = PlanBuilder.for(ankit, today: today)

    assert_equal [ essay, tasks(:practice_problems) ], plan
    assert_not_includes plan, tasks(:review_notes)
    assert_not_includes plan, tasks(:long_run)
  end

  test "for(user) returns an empty plan when nothing is pending" do
    sam = users(:sam)
    sam.tasks.update_all(status: "done")

    assert_empty PlanBuilder.for(sam)
  end
end
