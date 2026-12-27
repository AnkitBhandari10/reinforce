import { useCallback, useEffect, useState } from 'react'
import { getPlan, markDone, type Task } from './api'
import { DEFAULT_MINUTES, TaskCard } from './TaskCard'

export function Today() {
  // null means the plan has not loaded. An empty array means nothing is planned.
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)

  const loadPlan = useCallback(async () => {
    setError(null)
    try {
      setTasks(await getPlan())
    } catch {
      // Clear the list so an out-of-date plan is never shown as current.
      setTasks(null)
      setError('Could not load your plan. Check that Rails is running.')
    }
  }, [])

  useEffect(() => {
    void loadPlan()
  }, [loadPlan])

  async function handleDone(task: Task) {
    setSavingId(task.id)
    setError(null)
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

  const totalMinutes = (tasks ?? []).reduce(
    (total, task) => total + (task.minutes ?? DEFAULT_MINUTES),
    0,
  )

  return (
    <main>
      <header>
        <h1>Today</h1>
        {tasks && <p className="total">{totalMinutes} minutes planned</p>}
      </header>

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
    </main>
  )
}
