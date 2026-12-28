import type { Task } from './api'

// Must match DEFAULT_MINUTES in app/services/plan_builder.rb.
export const DEFAULT_MINUTES = 30

type TaskCardProps = {
  task: Task
  saving: boolean
  disabled: boolean
  onDone: (task: Task) => void
}

function formatDueDate(dueDate: string): string {
  // new Date('2026-12-28') means midnight UTC, which is the day before in the US.
  // Passing the parts separately creates a local date instead.
  const [year, month, day] = dueDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function TaskCard({ task, saving, disabled, onDone }: TaskCardProps) {
  return (
    <li className="task">
      <div className="task-body">
        <h3>{task.title}</h3>
        <dl>
          <div>
            <dt>Time</dt>
            <dd>
              {task.minutes === null
                ? `${DEFAULT_MINUTES} min (estimated)`
                : `${task.minutes} min`}
            </dd>
          </div>
          <div>
            <dt>Importance</dt>
            <dd>{task.importance} of 5</dd>
          </div>
          <div>
            <dt>Due</dt>
            <dd>{formatDueDate(task.due_date)}</dd>
          </div>
          <div>
            <dt>Times missed</dt>
            <dd>{task.times_missed}</dd>
          </div>
        </dl>
      </div>
      <button
        type="button"
        disabled={disabled}
        aria-label={`Mark ${task.title} done`}
        onClick={() => onDone(task)}
      >
        {saving ? 'Saving…' : 'Mark done'}
      </button>
    </li>
  )
}
