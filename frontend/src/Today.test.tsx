import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import type { Task } from './api'
import { Today } from './Today'

function task(id: number, minutes: number | null): Task {
  return {
    id,
    title: `Task ${id}`,
    minutes,
    importance: 3,
    due_date: '2027-01-05',
    times_missed: 0,
    status: 'pending',
    goal_id: null,
    event_id: null,
  }
}

// Shows the page with a fake plan, so nothing reaches Rails.
function showPlan(plan: Task[]) {
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(plan)))
  render(<Today />)
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test.each([
  { minutes: [], total: '0 min of 4 h planned' },
  { minutes: [45], total: '45 min of 4 h planned' },
  { minutes: [90, 90, 45], total: '3 h 45 min of 4 h planned' },
  { minutes: [240], total: '4 h of 4 h planned' },
  // A task without minutes counts as 30.
  { minutes: [60, null], total: '1 h 30 min of 4 h planned' },
])('shows "$total"', async ({ minutes, total }) => {
  showPlan(minutes.map((value, index) => task(index + 1, value)))

  expect(await screen.findByText(total)).toBeTruthy()
})

test('shows the plan before the form', async () => {
  showPlan([task(1, 30)])

  const plan = await screen.findByRole('list')
  const form = screen.getByRole('form', { name: 'Add a task' })
  expect(
    plan.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
})
