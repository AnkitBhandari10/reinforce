import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Task } from './api'
import { Today } from './Today'

// These tests show the whole Today page, because it reloads the plan after a save.
// Only fetch is faked, so the real code in api.ts runs too.
const fetchMock = vi.fn<typeof fetch>()

const savedTask: Task = {
  id: 7,
  title: 'Read chapter 4',
  minutes: 45,
  importance: 5,
  due_date: '2027-01-05',
  times_missed: 0,
  status: 'pending',
  goal_id: null,
  event_id: null,
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status })
}

// Each call to fetch uses up the next response, in order.
function respondWith(...responses: (Response | Promise<Response>)[]) {
  for (const response of responses) {
    fetchMock.mockImplementationOnce(async () => response)
  }
}

// Each request as "METHOD path", in the order they were sent.
function requests() {
  return fetchMock.mock.calls.map(
    ([path, options]) => `${options?.method ?? 'GET'} ${path}`,
  )
}

// The task sent to Rails by the first POST.
function sentTask() {
  const post = fetchMock.mock.calls.find(
    ([, options]) => options?.method === 'POST',
  )
  return JSON.parse(String(post?.[1]?.body)).task
}

function field(label: string) {
  return screen.getByLabelText<HTMLInputElement | HTMLSelectElement>(label)
}

// The text a screen reader reads out with the field, or null if there is none.
function errorFor(label: string) {
  const id = field(label).getAttribute('aria-describedby')
  return id && document.getElementById(id)?.textContent
}

async function showPage() {
  render(<Today />)
  await screen.findByText('Nothing planned for today.')
}

beforeEach(() => {
  // Any request a test did not plan for fails, so nothing can reach Rails.
  fetchMock.mockReset()
  fetchMock.mockRejectedValue(new Error('Unexpected request'))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('saves a valid task and reloads the plan', async () => {
  const user = userEvent.setup()
  respondWith(
    jsonResponse([]),
    jsonResponse(savedTask, 201),
    jsonResponse([savedTask]),
  )
  await showPage()

  await user.type(field('Title'), 'Read chapter 4')
  await user.type(field('Minutes (optional)'), '45')
  await user.selectOptions(field('Importance'), '5')
  await user.type(field('Due date'), '2027-01-05')
  await user.click(screen.getByRole('button', { name: 'Add task' }))

  await screen.findByText(`Saved "Read chapter 4". It's in today's plan.`)
  expect(
    within(screen.getByRole('list')).getByText('Read chapter 4'),
  ).toBeTruthy()
  expect(sentTask()).toEqual({
    title: 'Read chapter 4',
    minutes: '45',
    importance: 5,
    due_date: '2027-01-05',
  })
  expect(requests()).toEqual([
    'GET /users/1/plan',
    'POST /users/1/tasks',
    'GET /users/1/plan',
  ])
})

test('shows a 422 error next to its field and keeps what was typed', async () => {
  const user = userEvent.setup()
  respondWith(
    jsonResponse([]),
    jsonResponse({ errors: { minutes: ['is not a number'] } }, 422),
  )
  await showPage()

  await user.type(field('Title'), 'Read chapter 4')
  await user.type(field('Minutes (optional)'), 'abc')
  await user.selectOptions(field('Importance'), '5')
  await user.type(field('Due date'), '2027-01-05')
  await user.click(screen.getByRole('button', { name: 'Add task' }))

  await waitFor(() =>
    expect(errorFor('Minutes (optional)')).toBe('is not a number'),
  )
  expect(errorFor('Title')).toBeNull()
  expect(errorFor('Importance')).toBeNull()
  expect(errorFor('Due date')).toBeNull()

  expect(field('Title').value).toBe('Read chapter 4')
  expect(field('Minutes (optional)').value).toBe('abc')
  expect(field('Importance').value).toBe('5')
  expect(field('Due date').value).toBe('2027-01-05')
})

test('sends blank minutes as null', async () => {
  const user = userEvent.setup()
  respondWith(
    jsonResponse([]),
    jsonResponse({ ...savedTask, minutes: null }, 201),
    jsonResponse([]),
  )
  await showPage()

  await user.type(field('Title'), 'Read chapter 4')
  await user.type(field('Due date'), '2027-01-05')
  await user.click(screen.getByRole('button', { name: 'Add task' }))

  await screen.findByText(`Saved "Read chapter 4". It didn't fit in today's plan.`)
  expect(sentTask().minutes).toBeNull()
})

test('disables the button while saving', async () => {
  const user = userEvent.setup()
  // Rails "answers" only when the test calls finishSaving.
  let finishSaving!: (response: Response) => void
  const saveResponse = new Promise<Response>((resolve) => {
    finishSaving = resolve
  })
  respondWith(jsonResponse([]), saveResponse, jsonResponse([]))
  await showPage()

  await user.type(field('Title'), 'Read chapter 4')
  await user.type(field('Due date'), '2027-01-05')
  await user.click(screen.getByRole('button', { name: 'Add task' }))

  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Saving…' })
  expect(button.disabled).toBe(true)

  finishSaving(jsonResponse(savedTask, 201))
  await waitFor(() => expect(button.disabled).toBe(false))
  expect(button.textContent).toBe('Add task')
})
