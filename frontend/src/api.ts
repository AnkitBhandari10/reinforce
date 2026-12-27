// There is no login yet, so every request uses the demo user.
const DEMO_USER_ID = 1

export type Task = {
  id: number
  title: string
  minutes: number | null
  importance: number
  due_date: string // YYYY-MM-DD
  times_missed: number
  status: 'pending' | 'done'
  goal_id: number | null
  event_id: number | null
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/users/${DEMO_USER_ID}${path}`, options)

  // fetch only throws when the network fails, so check for 404, 422 and 500 here.
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json()
}

export function getPlan(): Promise<Task[]> {
  return request<Task[]>('/plan')
}

export function markDone(taskId: number): Promise<Task> {
  return request<Task>(`/tasks/${taskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task: { status: 'done' } }),
  })
}
