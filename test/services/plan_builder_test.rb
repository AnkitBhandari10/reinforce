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

  test "a bad week gives a lighter day" do
    today = Date.new(2027, 1, 4)
    tasks = %w[A B].map { |t| Task.new(title: t, importance: 3, due_date: today + 5, minutes: 60) }

    good = PlanBuilder.new(tasks: tasks, today: today, free_minutes: 120, completion_rate: 1.0).call
    bad = PlanBuilder.new(tasks: tasks, today: today, free_minutes: 120, completion_rate: 0.2).call

    assert_equal 2, good.size
    assert_equal 1, bad.size
  end

test "a task missed 3 times is flagged" do
  today = Date.new(2027, 1, 4)
  gym = Task.new(title: "Gym", importance: 2, due_date: today + 3, times_missed: 3)

  assert_equal [ gym ], PlanBuilder.new(tasks: [ gym ], today: today).needs_review
end
end
