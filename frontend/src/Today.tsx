import { useCallback, useEffect, useState } from 'react'
import { getPlan, markDone, type Task } from './api'
import { DEFAULT_MINUTES, TaskCard } from './TaskCard'
import { TaskForm } from './TaskForm'

// Must match the free_minutes default in app/services/plan_builder.rb.
const FREE_MINUTES = 240

// For example, 225 becomes "3 h 45 min" and 240 becomes "4 h".
function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60

  if (hours === 0) return `${minutes} min`
  if (minutes === 0) return `${hours} h`
  return `${hours} h ${minutes} min`
}

export function Today() {
  // null means the plan has not loaded. An empty array means nothing is planned.
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  // Returns the plan it loaded, or null if loading failed.
  const loadPlan = useCallback(async (): Promise<Task[] | null> => {
    setError(null)
    try {
      const plan = await getPlan()
      setTasks(plan)
      return plan
    } catch {
      // Clear the list so an out-of-date plan is never shown as current.
      setTasks(null)
      setError('Could not load your plan. Check that Rails is running.')
      return null
    }
  }, [])

  useEffect(() => {
    void loadPlan()
  }, [loadPlan])

  async function handleDone(task: Task) {
    setSavingId(task.id)
    setError(null)
    setSavedMessage(null)
    try {
      await markDone(task.id)
      // Reload rather than remove the task here, because Rails may add
      // another task to the time that was freed.
      await loadPlan()
    } catch {
      setError(`Could not mark "${task.title}" done. Please try again.`)
    } finally {
      setSavingId(null)
    }
  }

  async function handleCreated(task: Task) {
    // Confirm the save before reloading, so a failed reload can't hide it.
    const saved = `Saved "${task.title}".`
    setSavedMessage(saved)

    const plan = await loadPlan()
    if (plan) {
      const planned = plan.some(({ id }) => id === task.id)
      setSavedMessage(
        planned
          ? `${saved} It's in today's plan.`
          : `${saved} It didn't fit in today's plan.`,
      )
    }
  }

  const totalMinutes = (tasks ?? []).reduce(
    (total, task) => total + (task.minutes ?? DEFAULT_MINUTES),
    0,
  )

  return (
    <main>
      <header>
        <h1>Reinforce</h1>
        <p>
          Plans your day by ranking tasks on deadline and importance, then
          fitting them into 4 hours.
        </p>
      </header>

      <div className="plan-heading">
        <h2>Today</h2>
        {tasks && (
          <p className="total">
            {formatMinutes(totalMinutes)} of {formatMinutes(FREE_MINUTES)}{' '}
            planned
          </p>
        )}
      </div>

      {error && (
        <div className="error" role="alert">
          <p>{error}</p>
          {tasks === null && (
            <button type="button" onClick={() => void loadPlan()}>
              Try again
            </button>
          )}
        </div>
      )}

      {tasks === null && !error && (
        <p className="message" role="status">
          Loading your plan…
        </p>
      )}

      {tasks?.length === 0 && (
        <p className="message">Nothing planned for today.</p>
      )}

      {tasks && tasks.length > 0 && (
        <ol className="tasks">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              saving={savingId === task.id}
              disabled={savingId !== null}
              onDone={handleDone}
            />
          ))}
        </ol>
      )}

      <TaskForm
        onSubmit={() => setSavedMessage(null)}
        onCreated={handleCreated}
      />

      {/* Always on the page, so screen readers announce it when the text changes. */}
      <p className="saved" role="status">
        {savedMessage}
      </p>

      <footer>
        <a href="https://github.com/AnkitBhandari10/reinforce">
          View the code on GitHub
        </a>
      </footer>
    </main>
  )
}
