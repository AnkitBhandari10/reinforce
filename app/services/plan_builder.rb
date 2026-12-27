class PlanBuilder
  def self.for(user, today: Date.current)
    new(tasks: user.tasks.pending, today: today).call
  end

  def initialize(tasks:, today:)
    @tasks = tasks
    @today = today
  end

  def call
    @tasks.sort_by { |task| - score(task) }
  end

  private

  def score(task)
    days_left = (task.due_date - @today).to_i
    urgency = 10.0 / [ days_left, 1 ].max
    missed = [ task.times_missed, 3 ].min

    2 * task.importance + urgency + missed
  end
end
