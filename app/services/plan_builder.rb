class PlanBuilder
  DEFAULT_MINUTES = 30
  MISS_LIMIT = 3

  def self.for(user, today: Date.current, free_minutes: 240, completion_rate: 1.0)
    new(
      tasks: user.tasks.pending,
      today: today,
      free_minutes: free_minutes,
      completion_rate: completion_rate
    ).call
  end

  def initialize(tasks:, today:, free_minutes: 240, completion_rate: 1.0)
    @tasks = tasks
    @today = today
    @limit = (free_minutes * completion_rate.clamp(0.6, 1.0)).round
  end

  def call
    urgent, others = ranked.partition { |task| urgent?(task) }
    used = urgent.sum { |task| minutes_for(task) }

    fitting = others.select do |task|
      fits = used + minutes_for(task) <= @limit
      used += minutes_for(task) if fits
      fits
    end

    urgent + fitting
  end

  def needs_review
    @tasks.select { |task| task.times_missed >= MISS_LIMIT }
  end

  private

  def ranked
    @tasks.sort_by { |task| -score(task) }
  end

  def urgent?(task)
    days_left(task) <= 1
  end

  def minutes_for(task)
    task.minutes || DEFAULT_MINUTES
  end

  def days_left(task)
         (task.due_date - @today).to_i
  end

  def score(task)
    urgency = 10.0 / [ days_left(task), 1 ].max
    missed = [ task.times_missed, MISS_LIMIT ].min

    2 * task.importance + urgency + missed
  end
end
