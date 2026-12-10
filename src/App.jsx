import { useState, useEffect, useRef } from 'react'

// ---------- Data ----------

const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
]

const TYPES = ['feature', 'bug']
const ASSIGNEES = ['Iravati Dhavale', 'Cursor', 'Claude']
const AI_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other']

const AVATAR_COLORS = {
  'Iravati Dhavale': { background: '#EDE9FE', color: '#6D28D9' },
  Cursor: { background: '#E2E8F0', color: '#334155' },
  Claude: { background: '#FFEDD5', color: '#C2410C' },
}

const STORAGE_KEY = 'kanban-tasks'
const DELIVERABLES_STORAGE_KEY = 'kanban-deliverables'

const CONTEXT_TEMPLATE = `## Background
- 

## Constraints
- 

## Tried so far
- 

## Pick up
- `

const DEFAULT_DELIVERABLES = [
  {
    id: 'presentation',
    label: 'Presentation',
    url: 'https://docs.google.com/presentation/d/1x9k-kanban-pitch-deck/edit',
  },
  { id: 'demo', label: 'Demo', url: '' },
  { id: 'report', label: 'Report', url: '' },
  { id: 'documentation', label: 'Documentation', url: '' },
]

// Relative date helper so seeded due-date tints stay accurate regardless of current date.
function daysFromToday(offsetDays) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.toLocaleDateString('en-CA')
}

function buildSampleTasks() {
  return [
    // To Do (3 tasks)
    {
      id: 1001,
      title: 'Design workspace onboarding flow',
      description: 'Create a 3-step welcome checklist for first-time project leads.',
      type: 'feature',
      status: 'todo',
      assignee: 'Iravati Dhavale',
      dueDate: daysFromToday(5),
      createdDate: daysFromToday(-1),
      context: CONTEXT_TEMPLATE,
      contextTool: 'Claude',
      contextUpdatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    },
    {
      id: 1002,
      title: 'Audit keyboard focus states on modal inputs',
      description: 'Ensure Tab order and Escape handling work across Safari and Chrome.',
      type: 'bug',
      status: 'todo',
      assignee: 'Cursor',
      dueDate: daysFromToday(1),
      createdDate: daysFromToday(-2),
      context: CONTEXT_TEMPLATE,
      contextTool: '',
      contextUpdatedAt: '',
    },
    {
      id: 1003,
      title: 'Add CSV export for sprint retrospective',
      description: 'Allow exporting filtered tasks with assignee, status, and due dates.',
      type: 'feature',
      status: 'todo',
      assignee: 'Claude',
      dueDate: daysFromToday(7),
      createdDate: daysFromToday(0),
      context: CONTEXT_TEMPLATE,
      contextTool: '',
      contextUpdatedAt: '',
    },

    // In Progress (3 tasks)
    {
      id: 1004,
      title: 'Implement AI handoff context packets',
      description: 'Attach structured Markdown briefs and one-click prompt copy to every task.',
      type: 'feature',
      status: 'in-progress',
      assignee: 'Claude',
      dueDate: daysFromToday(0),
      createdDate: daysFromToday(-3),
      context: `## Background
- Solo builders and small teams lose 10–15 minutes re-explaining repo structure and edge cases every time they switch between Claude, Cursor, and ChatGPT.

## Constraints
- Must stay 100% client-side with zero backend dependencies.
- Keep copied Markdown clean enough to paste directly into any LLM chat without manual cleanup.

## Tried so far
- Tested JSON export, which felt noisy in chat prompts; switched to structured Markdown sections with task title, description, and handoff brief.

## Pick up
- Verify clipboard fallback for non-HTTPS local previews and confirm toast feedback triggers reliably.`,
      contextTool: 'Claude',
      contextUpdatedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    },
    {
      id: 1005,
      title: 'Fix mobile viewport overflow on filter sidebar',
      description: 'Horizontal scrollbar appears when resizing below 768px on iOS Safari.',
      type: 'bug',
      status: 'in-progress',
      assignee: 'Cursor',
      dueDate: daysFromToday(-1),
      createdDate: daysFromToday(-4),
      context: `## Background
- Sidebar sticky positioning caused horizontal bleed on narrow mobile viewports.

## Constraints
- Keep zero external CSS frameworks; pure responsive CSS only.

## Tried so far
- Switched .kb-layout to flex-direction: column under 900px.

## Pick up
- Verify touch scrolling and modal input zoom behavior on Safari.`,
      contextTool: 'Cursor',
      contextUpdatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
    {
      id: 1006,
      title: 'Wire deliverable status indicators above board',
      description: 'Track Presentation, Demo, Report, and Documentation links with live readiness dots.',
      type: 'feature',
      status: 'in-progress',
      assignee: 'Iravati Dhavale',
      dueDate: daysFromToday(3),
      createdDate: daysFromToday(-2),
      context: CONTEXT_TEMPLATE,
      contextTool: 'Lovable',
      contextUpdatedAt: '',
    },

    // Review (3 tasks)
    {
      id: 1007,
      title: 'Urgency color-coding for due date badges',
      description: 'Highlight overdue, <24h, >2d safe, and completed neutral states automatically.',
      type: 'feature',
      status: 'review',
      assignee: 'Cursor',
      dueDate: daysFromToday(1),
      createdDate: daysFromToday(-5),
      context: CONTEXT_TEMPLATE,
      contextTool: 'Cursor',
      contextUpdatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    },
    {
      id: 1008,
      title: 'Fix duplicate toast timer when switching assignees rapidly',
      description: 'Rapid handoffs caused older timeout to dismiss the newest confirmation banner early.',
      type: 'bug',
      status: 'review',
      assignee: 'Claude',
      dueDate: daysFromToday(4),
      createdDate: daysFromToday(-4),
      context: CONTEXT_TEMPLATE,
      contextTool: 'Claude',
      contextUpdatedAt: '',
    },
    {
      id: 1009,
      title: 'Command palette keyboard navigation & quick handoff',
      description: 'Allow Cmd/Ctrl+K search across tasks to copy context or advance workflow stage.',
      type: 'feature',
      status: 'review',
      assignee: 'Iravati Dhavale',
      dueDate: daysFromToday(6),
      createdDate: daysFromToday(-3),
      context: CONTEXT_TEMPLATE,
      contextTool: '',
      contextUpdatedAt: '',
    },

    // Done (3 tasks)
    {
      id: 1010,
      title: 'Set up localStorage persistence layer',
      description: 'Automatically hydrate and save task mutations without page reloads.',
      type: 'feature',
      status: 'done',
      assignee: 'Iravati Dhavale',
      dueDate: daysFromToday(-3),
      createdDate: daysFromToday(-8),
      context: CONTEXT_TEMPLATE,
      contextTool: '',
      contextUpdatedAt: '',
    },
    {
      id: 1011,
      title: 'Fix timezone off-by-one bug in date formatter',
      description: 'Parse YYYY-MM-DD strings directly instead of UTC Date constructor.',
      type: 'bug',
      status: 'done',
      assignee: 'Cursor',
      dueDate: daysFromToday(-2),
      createdDate: daysFromToday(-7),
      context: CONTEXT_TEMPLATE,
      contextTool: 'Cursor',
      contextUpdatedAt: '',
    },
    {
      id: 1012,
      title: 'Build multi-criteria sidebar filter engine',
      description: 'Combine live search with assignee, type, and status dropdown filters.',
      type: 'feature',
      status: 'done',
      assignee: 'Claude',
      dueDate: daysFromToday(-1),
      createdDate: daysFromToday(-6),
      context: CONTEXT_TEMPLATE,
      contextTool: 'Claude',
      contextUpdatedAt: '',
    },
  ]
}

// ---------- Helper functions ----------

function normalizeTask(task) {
  return {
    ...task,
    context: typeof task.context === 'string' ? task.context : CONTEXT_TEMPLATE,
    contextTool: task.contextTool || '',
    contextUpdatedAt: task.contextUpdatedAt || '',
  }
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeTask)
      }
    }
  } catch (error) {
    console.error('Could not read tasks from localStorage:', error)
  }
  return buildSampleTasks()
}

function loadDeliverables() {
  try {
    const saved = localStorage.getItem(DELIVERABLES_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length === DEFAULT_DELIVERABLES.length) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Could not read deliverables from localStorage:', error)
  }
  return DEFAULT_DELIVERABLES
}

function today() {
  return new Date().toLocaleDateString('en-CA')
}

function emptyForm() {
  return {
    title: '',
    description: '',
    type: 'feature',
    status: 'todo',
    assignee: ASSIGNEES[0],
    dueDate: '',
    createdDate: today(),
    context: CONTEXT_TEMPLATE,
    contextTool: '',
    contextUpdatedAt: '',
  }
}

function formatDate(dateString) {
  if (!dateString) return ''
  const [year, month, day] = dateString.split('-')
  return `${month}/${day}/${year}`
}

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function displayId(id) {
  return id > 99999 ? String(id).slice(-4) : id
}

function getNextStatus(currentStatus) {
  const index = COLUMNS.findIndex((col) => col.id === currentStatus)
  if (index === -1 || index === COLUMNS.length - 1) return null
  return COLUMNS[index + 1]
}

// Milestone 8: Compute due-date tint class and urgency metadata.
function getDueStatus(dueDate, status) {
  if (!dueDate) {
    return { tintClass: '', label: '', isOverdue: false, isUrgent: false }
  }
  if (status === 'done') {
    return { tintClass: 'due-neutral', label: 'Completed', isOverdue: false, isUrgent: false }
  }

  const [year, month, day] = dueDate.split('-').map(Number)
  const dueEnd = new Date(year, month - 1, day, 23, 59, 59, 999)
  const diffMs = dueEnd.getTime() - Date.now()
  const dayMs = 24 * 60 * 60 * 1000

  if (diffMs < 0) {
    return { tintClass: 'due-overdue', label: 'Overdue', isOverdue: true, isUrgent: true }
  }
  if (diffMs < dayMs) {
    return { tintClass: 'due-warning', label: 'Due soon (<24h)', isOverdue: false, isUrgent: true }
  }
  if (diffMs > 2 * dayMs) {
    return { tintClass: 'due-safe', label: 'On track', isOverdue: false, isUrgent: false }
  }
  return { tintClass: '', label: 'Due in 1–2 days', isOverdue: false, isUrgent: false }
}

// Milestone 9: Format relative timestamp for contextUpdatedAt.
function formatTimeAgo(isoString) {
  if (!isoString) return ''
  const timestamp = new Date(isoString).getTime()
  if (Number.isNaN(timestamp)) return ''

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (diffSeconds < 10) return 'just now'
  if (diffSeconds < 60) return `${diffSeconds}s ago`

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m ago`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}

// Milestone 10: Build clean Markdown block for copying to AI chats.
function buildContextMarkdown(task) {
  const lines = [`# ${task.title || 'Untitled Task'}`]

  if (task.description && task.description.trim()) {
    lines.push('', task.description.trim())
  }

  if (task.contextTool) {
    lines.push('', `**Target AI Tool:** ${task.contextTool}`)
  }

  const contextBody = (task.context || CONTEXT_TEMPLATE).trim()
  lines.push('', '---', '', contextBody)

  return lines.join('\n')
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to execCommand fallback.
    }
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch {
    copied = false
  }
  document.body.removeChild(textarea)
  return copied
}

// ---------- Small icon components ----------

function SparkleIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 6.3L20.5 10.5l-6.3 2.2L12 19l-2.2-6.3L3.5 10.5l6.3-2.2z" />
    </svg>
  )
}

function BugIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 10h8v5a4 4 0 0 1-8 0v-5z" />
      <path d="M9 10a3 3 0 0 1 6 0" />
      <path d="M4 14h4M16 14h4M5 8l3 2M19 8l-3 2M5 20l3-2M19 20l-3-2" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 16.5v.5" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  )
}

function CommandIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
    </svg>
  )
}

// ---------- The app ----------

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [deliverables, setDeliverables] = useState(loadDeliverables)

  // Sidebar filters.
  const [search, setSearch] = useState('')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Milestone 12 (secret-sauce): Focus Urgent mode + AI Handoff Command Palette (Cmd/Ctrl+K).
  const [urgentOnly, setUrgentOnly] = useState(false)
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)
  const [paletteQuery, setPaletteQuery] = useState('')
  const paletteInputRef = useRef(null)

  // Modal state.
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm())

  // Periodic tick so "last updated ... ago" stays fresh while modal is open.
  const [, setClockTick] = useState(0)

  // Toast message shown at the top of the screen.
  const [toast, setToast] = useState(null)

  // Persist tasks to localStorage.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  // Persist deliverables to localStorage.
  useEffect(() => {
    localStorage.setItem(DELIVERABLES_STORAGE_KEY, JSON.stringify(deliverables))
  }, [deliverables])

  // Hide the toast after 2.6 seconds.
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  // Global Cmd/Ctrl+K shortcut to open the AI Handoff Command Palette.
  useEffect(() => {
    function handleGlobalShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsPaletteOpen((prev) => {
          const next = !prev
          if (next) setPaletteQuery('')
          return next
        })
      } else if (event.key === 'Escape' && isPaletteOpen) {
        setIsPaletteOpen(false)
      }
    }
    window.addEventListener('keydown', handleGlobalShortcut)
    return () => window.removeEventListener('keydown', handleGlobalShortcut)
  }, [isPaletteOpen])

  useEffect(() => {
    if (isPaletteOpen && paletteInputRef.current) {
      paletteInputRef.current.focus()
    }
  }, [isPaletteOpen])

  // Close the modal when Escape is pressed, and refresh relative timestamps.
  useEffect(() => {
    if (!isModalOpen) return
    function handleKey(event) {
      if (event.key === 'Escape') {
        setIsModalOpen(false)
      }
    }
    const interval = setInterval(() => setClockTick((t) => t + 1), 15000)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      clearInterval(interval)
    }
  }, [isModalOpen])

  function showToast(text) {
    setToast({ text, id: Date.now() })
  }

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm())
    setIsModalOpen(true)
  }

  function openEditModal(task) {
    setEditingId(task.id)
    setForm(normalizeTask(task))
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
  }

  function handleChange(event) {
    const { name, value } = event.target
    if (name === 'context') {
      setForm({
        ...form,
        context: value,
        contextUpdatedAt: new Date().toISOString(),
      })
      return
    }
    setForm({ ...form, [name]: value })
  }

  function handleSave(event) {
    event.preventDefault()

    if (form.title.trim() === '') {
      return
    }

    const cleanTask = {
      ...form,
      title: form.title.trim(),
      context: typeof form.context === 'string' ? form.context : CONTEXT_TEMPLATE,
      contextTool: form.contextTool || '',
      contextUpdatedAt: form.contextUpdatedAt || '',
    }

    if (editingId === null) {
      setTasks([...tasks, { ...cleanTask, id: Date.now() }])
      showToast('Task created.')
    } else {
      const oldTask = tasks.find((task) => task.id === editingId)
      setTasks(
        tasks.map((task) =>
          task.id === editingId ? { ...cleanTask, id: editingId } : task
        )
      )
      if (oldTask && oldTask.assignee !== cleanTask.assignee) {
        showToast(`Handed off to ${cleanTask.assignee}.`)
      } else {
        showToast('Task saved.')
      }
    }

    closeModal()
  }

  function handleDelete() {
    if (!window.confirm('Delete this task?')) {
      return
    }
    setTasks(tasks.filter((task) => task.id !== editingId))
    showToast('Task deleted.')
    closeModal()
  }

  // Milestone 7: Hand off directly from card dropdown.
  function handleHandoff(taskId, newAssignee) {
    if (!newAssignee) return
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, assignee: newAssignee } : task
      )
    )
    showToast(`Handed off to ${newAssignee}.`)
  }

  // Milestone 10: Copy task Markdown prompt block to clipboard.
  async function handleCopyContext(taskOrForm, event) {
    if (event) {
      event.stopPropagation()
    }
    const markdown = buildContextMarkdown(taskOrForm)
    await copyTextToClipboard(markdown)
    showToast('Context copied. Paste it into your AI chat.')
  }

  // Milestone 11: Update pinned deliverable URL.
  function handleDeliverableChange(id, url) {
    setDeliverables((prev) =>
      prev.map((item) => (item.id === id ? { ...item, url } : item))
    )
  }

  // Milestone 12 (secret-sauce): One-click stage advance with automatic context copy on In Progress.
  async function handleAdvanceStage(task, event) {
    if (event) {
      event.stopPropagation()
    }
    const nextCol = getNextStatus(task.status)
    if (!nextCol) return

    const updatedTask = { ...task, status: nextCol.id }
    setTasks(tasks.map((t) => (t.id === task.id ? updatedTask : t)))

    if (nextCol.id === 'in-progress') {
      await copyTextToClipboard(buildContextMarkdown(updatedTask))
      showToast(`Moved to ${nextCol.label} — Context copied for ${updatedTask.assignee}!`)
    } else {
      showToast(`Moved to ${nextCol.label}.`)
    }
  }

  function clearFilters() {
    setSearch('')
    setAssigneeFilter('all')
    setTypeFilter('all')
    setStatusFilter('all')
    setUrgentOnly(false)
  }

  // Apply all sidebar filters + Urgent Focus mode.
  const searchText = search.trim().toLowerCase()
  const visibleTasks = tasks.filter((task) => {
    if (assigneeFilter !== 'all' && task.assignee !== assigneeFilter) return false
    if (typeFilter !== 'all' && task.type !== typeFilter) return false
    if (statusFilter !== 'all' && task.status !== statusFilter) return false
    if (urgentOnly && !getDueStatus(task.dueDate, task.status).isUrgent) return false
    if (searchText) {
      const haystack = `${task.title} ${task.description} ${task.context || ''} ${displayId(task.id)}`.toLowerCase()
      if (!haystack.includes(searchText)) return false
    }
    return true
  })

  const hasFilters =
    search !== '' ||
    assigneeFilter !== 'all' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    urgentOnly

  // Sprint Readiness metrics for Secret Sauce bar.
  const doneCount = tasks.filter((t) => t.status === 'done').length
  const completionPct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0
  const urgentCount = tasks.filter((t) => getDueStatus(t.dueDate, t.status).isUrgent).length
  const aiActiveCount = tasks.filter(
    (t) => t.status !== 'done' && (t.assignee === 'Claude' || t.assignee === 'Cursor')
  ).length

  const readyDeliverablesCount = deliverables.filter((d) => d.url.trim() !== '').length
  const contextUpdatedAgo = formatTimeAgo(form.contextUpdatedAt)

  // Command palette matches.
  const paletteNeedle = paletteQuery.trim().toLowerCase()
  const paletteTasks = tasks.filter((task) => {
    if (!paletteNeedle) return true
    return `${task.title} ${task.assignee} ${task.status} ${displayId(task.id)}`
      .toLowerCase()
      .includes(paletteNeedle)
  })

  return (
    <div className="kb-app">
      <style>{css}</style>

      {/* ----- Toast ----- */}
      {toast && (
        <div key={toast.id} className="kb-toast" role="status">
          {toast.text}
        </div>
      )}

      {/* ----- Top navigation bar ----- */}
      <nav className="kb-nav">
        <div className="kb-logo">
          <span className="kb-logo-mark">K</span>
          <span className="kb-logo-text">Kanban</span>
        </div>
        <span className="kb-nav-tab">Tasks</span>
        <div className="kb-spacer" />
        <button
          type="button"
          className="kb-cmd-trigger"
          onClick={() => {
            setPaletteQuery('')
            setIsPaletteOpen(true)
          }}
          title="Open AI Handoff Command Palette (Ctrl+K)"
        >
          <CommandIcon />
          <span>Quick Handoff</span>
          <kbd className="kb-kbd">Ctrl K</kbd>
        </button>
        <span className="kb-nav-user" title="Iravati Dhavale">
          ID
        </span>
      </nav>

      <div className="kb-layout">
        {/* ----- Left filter sidebar ----- */}
        <aside className="kb-sidebar">
          <h2 className="kb-sidebar-title">Filter options</h2>

          <label className="kb-field">
            Search tasks
            <input
              className="kb-input"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Title, description or #id"
            />
          </label>

          <label className="kb-field">
            Assignee
            <select
              className="kb-input"
              value={assigneeFilter}
              onChange={(event) => setAssigneeFilter(event.target.value)}
            >
              <option value="all">All Assignees</option>
              {ASSIGNEES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="kb-field">
            Type
            <select
              className="kb-input"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">All Types</option>
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === 'bug' ? 'Bug' : 'Feature'}
                </option>
              ))}
            </select>
          </label>

          <label className="kb-field">
            Status
            <select
              className="kb-input"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All Statuses</option>
              {COLUMNS.map((column) => (
                <option key={column.id} value={column.id}>
                  {column.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="kb-btn kb-btn-secondary kb-clear"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            Clear filters
          </button>

          <p className="kb-sidebar-note">
            Showing {visibleTasks.length} of {tasks.length} tasks
          </p>
        </aside>

        {/* ----- Main area ----- */}
        <main className="kb-main">
          {/* Milestone 11: Pinned Project Deliverables */}
          <section className="kb-deliverables" aria-label="Project deliverables">
            <div className="kb-deliverables-header">
              <span className="kb-deliverables-title">Project Deliverables</span>
              <span className="kb-deliverables-summary">
                {readyDeliverablesCount} of {deliverables.length} linked
              </span>
            </div>

            <div className="kb-deliverables-grid">
              {deliverables.map((item) => {
                const isFilled = item.url.trim() !== ''
                return (
                  <div
                    key={item.id}
                    className={`kb-deliverable-card ${isFilled ? 'is-ready' : ''}`}
                  >
                    <div className="kb-deliverable-top">
                      <span
                        className={`kb-status-dot ${isFilled ? 'kb-dot-filled' : 'kb-dot-empty'}`}
                        title={isFilled ? 'Link added' : 'Missing link'}
                        aria-label={isFilled ? 'Link added' : 'Missing link'}
                      />
                      <span className="kb-deliverable-label">{item.label}</span>
                      {isFilled && (
                        <a
                          className="kb-deliverable-open"
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          title={`Open ${item.label}`}
                        >
                          Open ↗
                        </a>
                      )}
                    </div>

                    <div className="kb-deliverable-input-wrap">
                      <LinkIcon />
                      <input
                        className="kb-deliverable-input"
                        type="url"
                        value={item.url}
                        onChange={(event) =>
                          handleDeliverableChange(item.id, event.target.value)
                        }
                        placeholder={`Paste ${item.label.toLowerCase()} URL...`}
                        aria-label={`${item.label} URL`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Milestone 12 (secret-sauce): Live Sprint Readiness & Focus Strip */}
          <section className="kb-pulse-bar" aria-label="Sprint readiness and quick focus">
            <div className="kb-pulse-progress">
              <div className="kb-pulse-labels">
                <span className="kb-pulse-heading">Sprint Velocity</span>
                <span className="kb-pulse-stat">
                  {doneCount}/{tasks.length} done ({completionPct}%)
                </span>
              </div>
              <div className="kb-progress-track">
                <div
                  className="kb-progress-fill"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div className="kb-pulse-chips">
              <span className="kb-pulse-chip">
                AI Agents Active: <strong>{aiActiveCount}</strong>
              </span>
              <button
                type="button"
                className={`kb-urgent-toggle ${urgentOnly ? 'is-active' : ''}`}
                onClick={() => setUrgentOnly((prev) => !prev)}
                title="Filter board to overdue and due-soon (<24h) tasks"
              >
                <AlertIcon />
                <span>
                  {urgentOnly ? 'Showing Urgent Only' : `Focus Urgent (${urgentCount})`}
                </span>
              </button>
            </div>
          </section>

          <div className="kb-page-header">
            <h1 className="kb-page-title">
              {visibleTasks.length} {visibleTasks.length === 1 ? 'Task' : 'Tasks'}
            </h1>
            <button type="button" className="kb-btn kb-btn-primary" onClick={openCreateModal}>
              + New Task
            </button>
          </div>

          <div className="kb-board-wrap">
            <div className="kb-board">
              {COLUMNS.map((column) => {
                const columnTasks = visibleTasks.filter((task) => task.status === column.id)

                return (
                  <section key={column.id} className="kb-column">
                    <div className="kb-column-header">
                      <h2 className="kb-column-title">{column.label}</h2>
                      <span className="kb-count">{columnTasks.length}</span>
                    </div>

                    {columnTasks.length === 0 && <p className="kb-empty">No tasks here</p>}

                    {columnTasks.map((task) => {
                      const dueInfo = getDueStatus(task.dueDate, task.status)
                      const nextCol = getNextStatus(task.status)

                      return (
                        <article
                          key={task.id}
                          className={[
                            'kb-card',
                            task.type === 'bug' ? 'kb-card-bug' : 'kb-card-feature',
                            dueInfo.tintClass,
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          tabIndex={0}
                          role="button"
                          onClick={() => openEditModal(task)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' && event.target === event.currentTarget) {
                              openEditModal(task)
                            }
                          }}
                        >
                          {/* Top row: task id + type badge */}
                          <div className="kb-card-top">
                            <span className="kb-task-id">#{displayId(task.id)}</span>
                            <div className="kb-card-badges">
                              {task.contextTool && (
                                <span className="kb-tool-pill" title="Target AI tool">
                                  {task.contextTool}
                                </span>
                              )}
                              <span
                                className={
                                  task.type === 'bug'
                                    ? 'kb-badge kb-badge-bug'
                                    : 'kb-badge kb-badge-feature'
                                }
                              >
                                {task.type === 'bug' ? <BugIcon /> : <SparkleIcon />}
                                {task.type === 'bug' ? 'Bug' : 'Feature'}
                              </span>
                            </div>
                          </div>

                          {/* Title + description preview */}
                          <h3 className="kb-card-title">{task.title}</h3>
                          {task.description && <p className="kb-card-desc">{task.description}</p>}

                          {/* Meta row: Copy Context + One-Click Stage Advance */}
                          <div className="kb-meta">
                            <button
                              type="button"
                              className="kb-copy-btn"
                              onClick={(event) => handleCopyContext(task, event)}
                              title="Copy Markdown prompt context"
                            >
                              <CopyIcon />
                              Copy Context
                            </button>

                            {nextCol && (
                              <button
                                type="button"
                                className="kb-advance-btn"
                                onClick={(event) => handleAdvanceStage(task, event)}
                                title={`Move directly to ${nextCol.label}`}
                              >
                                → {nextCol.label}
                              </button>
                            )}
                          </div>

                          {/* Bottom row: avatar, due date, handoff */}
                          <div className="kb-card-bottom">
                            <span
                              className="kb-avatar"
                              style={AVATAR_COLORS[task.assignee]}
                              title={task.assignee}
                            >
                              {getInitials(task.assignee)}
                            </span>

                            {task.dueDate && (
                              <span
                                className={`kb-due ${dueInfo.tintClass ? `kb-due-pill ${dueInfo.tintClass}` : ''}`}
                                title={dueInfo.label}
                              >
                                <CalendarIcon />
                                {formatDate(task.dueDate)}
                                {dueInfo.isOverdue && <AlertIcon />}
                              </span>
                            )}

                            <div className="kb-spacer" />

                            <select
                              className="kb-handoff"
                              value=""
                              aria-label={`Hand off ${task.title}`}
                              onClick={(event) => event.stopPropagation()}
                              onChange={(event) => handleHandoff(task.id, event.target.value)}
                            >
                              <option value="" disabled>
                                Hand off to...
                              </option>
                              {ASSIGNEES.filter((name) => name !== task.assignee).map((name) => (
                                <option key={name} value={name}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </article>
                      )
                    })}
                  </section>
                )
              })}
            </div>
          </div>
        </main>
      </div>

      {/* ----- Milestone 12 (secret-sauce): AI Handoff Command Palette ----- */}
      {isPaletteOpen && (
        <div className="kb-overlay" onClick={() => setIsPaletteOpen(false)}>
          <div
            className="kb-palette"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-label="AI Handoff Command Palette"
          >
            <div className="kb-palette-search">
              <CommandIcon />
              <input
                ref={paletteInputRef}
                className="kb-palette-input"
                type="text"
                value={paletteQuery}
                onChange={(event) => setPaletteQuery(event.target.value)}
                placeholder="Search any task to copy AI context, edit, or advance stage..."
              />
              <button
                type="button"
                className="kb-palette-esc"
                onClick={() => setIsPaletteOpen(false)}
              >
                ESC
              </button>
            </div>

            <div className="kb-palette-list">
              {paletteTasks.length === 0 && (
                <p className="kb-empty">No matching tasks found</p>
              )}

              {paletteTasks.map((task) => {
                const nextCol = getNextStatus(task.status)
                const colLabel =
                  COLUMNS.find((c) => c.id === task.status)?.label || task.status

                return (
                  <div key={task.id} className="kb-palette-item">
                    <div className="kb-palette-info">
                      <span className="kb-palette-title">
                        #{displayId(task.id)} {task.title}
                      </span>
                      <span className="kb-palette-sub">
                        {colLabel} · Owner: {task.assignee}
                        {task.contextTool ? ` · Tool: ${task.contextTool}` : ''}
                      </span>
                    </div>

                    <div className="kb-palette-actions">
                      <button
                        type="button"
                        className="kb-copy-btn"
                        onClick={() => {
                          handleCopyContext(task)
                          setIsPaletteOpen(false)
                        }}
                      >
                        <CopyIcon />
                        Copy Context
                      </button>

                      {nextCol && (
                        <button
                          type="button"
                          className="kb-advance-btn"
                          onClick={() => {
                            handleAdvanceStage(task)
                            setIsPaletteOpen(false)
                          }}
                        >
                          → {nextCol.label}
                        </button>
                      )}

                      <button
                        type="button"
                        className="kb-copy-btn"
                        onClick={() => {
                          setIsPaletteOpen(false)
                          openEditModal(task)
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* ----- Task Create / Edit Modal ----- */}
      {isModalOpen && (
        <div className="kb-overlay" onClick={closeModal}>
          <form
            className="kb-modal"
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSave}
          >
            <div className="kb-modal-header">
              <h2 className="kb-modal-title">{editingId === null ? 'New task' : 'Edit task'}</h2>
              <button
                type="button"
                className="kb-btn kb-btn-secondary kb-btn-sm"
                onClick={(event) => handleCopyContext(form, event)}
              >
                <CopyIcon />
                Copy Context
              </button>
            </div>

            <label className="kb-label">
              Title
              <input
                className="kb-input"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="What needs to be done?"
                required
                autoFocus
              />
            </label>

            <label className="kb-label">
              Description
              <textarea
                className="kb-input kb-textarea"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add a few details (optional)"
              />
            </label>

            <div className="kb-row">
              <label className="kb-label">
                Type
                <select className="kb-input" name="type" value={form.type} onChange={handleChange}>
                  {TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === 'bug' ? 'Bug' : 'Feature'}
                    </option>
                  ))}
                </select>
              </label>

              <label className="kb-label">
                Status
                <select
                  className="kb-input"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  {COLUMNS.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="kb-row">
              <label className="kb-label">
                Assignee
                <select
                  className="kb-input"
                  name="assignee"
                  value={form.assignee}
                  onChange={handleChange}
                >
                  {ASSIGNEES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="kb-label">
                Due date
                <input
                  className="kb-input"
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className="kb-row">
              <label className="kb-label">
                Created date
                <input
                  className="kb-input"
                  type="date"
                  name="createdDate"
                  value={form.createdDate}
                  onChange={handleChange}
                />
              </label>

              <label className="kb-label">
                AI Tool (optional)
                <select
                  className="kb-input"
                  name="contextTool"
                  value={form.contextTool}
                  onChange={handleChange}
                >
                  <option value="">None selected</option>
                  {AI_TOOLS.map((tool) => (
                    <option key={tool} value={tool}>
                      {tool}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Milestone 9: Markdown Context block + last updated hint */}
            <div className="kb-label">
              <div className="kb-context-label-row">
                <label htmlFor="kb-context-field">Context</label>
                {contextUpdatedAgo && (
                  <span className="kb-context-updated">
                    last updated {contextUpdatedAgo}
                  </span>
                )}
              </div>
              <textarea
                id="kb-context-field"
                className="kb-input kb-textarea kb-context-textarea"
                name="context"
                value={form.context}
                onChange={handleChange}
                placeholder="Markdown handoff notes..."
              />
            </div>

            <div className="kb-modal-actions">
              {editingId !== null && (
                <button type="button" className="kb-btn kb-btn-danger" onClick={handleDelete}>
                  Delete
                </button>
              )}
              <div className="kb-spacer" />
              <button type="button" className="kb-btn kb-btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="kb-btn kb-btn-primary">
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

// ---------- Styles ----------

const css = `
.kb-app {
  min-height: 100vh;
  background: #F1F3F5;
  color: #0F172A;
  font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.kb-app * { box-sizing: border-box; }
.kb-spacer { flex: 1; }

/* Top navigation */
.kb-nav {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 20px;
  height: 52px;
  padding: 0 20px;
  background: #FFFFFF;
  border-bottom: 1px solid #E2E8F0;
}
.kb-logo { display: flex; align-items: center; gap: 8px; }
.kb-logo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  font-size: 14px;
  font-weight: 700;
  color: #FFFFFF;
  background: #0E9384;
  border-radius: 7px;
}
.kb-logo-text { font-size: 16px; font-weight: 700; }
.kb-nav-tab {
  display: inline-flex;
  align-items: center;
  height: 52px;
  padding: 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: #0E9384;
  border-bottom: 2px solid #0E9384;
}
.kb-cmd-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  color: #475569;
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 8px;
  cursor: pointer;
}
.kb-cmd-trigger:hover {
  border-color: #0E9384;
  color: #0F172A;
}
.kb-kbd {
  padding: 1px 5px;
  font-size: 10px;
  font-family: inherit;
  color: #64748B;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 4px;
}
.kb-nav-user {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 12px;
  font-weight: 700;
  color: #6D28D9;
  background: #EDE9FE;
  border-radius: 50%;
}

/* Layout: sidebar + main */
.kb-layout { display: flex; align-items: flex-start; }
.kb-sidebar {
  position: sticky;
  top: 52px;
  flex-shrink: 0;
  width: 240px;
  min-height: calc(100vh - 52px);
  padding: 20px 16px;
  background: #FFFFFF;
  border-right: 1px solid #E2E8F0;
}
.kb-sidebar-title { margin: 0 0 16px; font-size: 13px; font-weight: 700; color: #334155; }
.kb-field {
  display: block;
  margin-bottom: 14px;
  font-size: 12px;
  font-weight: 600;
  color: #64748B;
}
.kb-clear { width: 100%; margin-top: 4px; }
.kb-clear:disabled { opacity: 0.5; cursor: default; }
.kb-sidebar-note { margin: 14px 0 0; font-size: 12px; color: #94A3B8; }

.kb-main { flex: 1; min-width: 0; padding: 20px 24px 32px; }
.kb-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.kb-page-title { margin: 0; font-size: 22px; font-weight: 700; }

/* Milestone 11: Project Deliverables Bar */
.kb-deliverables {
  margin-bottom: 12px;
  padding: 12px 14px;
  background: #FFFFFF;
  border: 1px solid #DDE3EA;
  border-radius: 10px;
}
.kb-deliverables-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.kb-deliverables-title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #475569;
}
.kb-deliverables-summary {
  font-size: 12px;
  font-weight: 500;
  color: #64748B;
}
.kb-deliverables-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(180px, 1fr));
  gap: 10px;
}
.kb-deliverable-card {
  padding: 9px 10px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.kb-deliverable-card.is-ready {
  background: #F0FDF9;
  border-color: #99F6E4;
}
.kb-deliverable-top {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
}
.kb-status-dot {
  flex-shrink: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.kb-dot-empty {
  border: 2px solid #94A3B8;
  background: transparent;
}
.kb-dot-filled {
  background: #0E9384;
  box-shadow: 0 0 0 2px rgba(14, 147, 132, 0.2);
}
.kb-deliverable-label {
  font-size: 13px;
  font-weight: 600;
  color: #1E293B;
}
.kb-deliverable-open {
  margin-left: auto;
  font-size: 11px;
  font-weight: 600;
  color: #0E9384;
  text-decoration: none;
}
.kb-deliverable-open:hover {
  text-decoration: underline;
}
.kb-deliverable-input-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  color: #64748B;
}
.kb-deliverable-input-wrap:focus-within {
  border-color: #0E9384;
  box-shadow: 0 0 0 2px rgba(14, 147, 132, 0.16);
}
.kb-deliverable-input {
  width: 100%;
  min-width: 0;
  border: none;
  background: transparent;
  font-size: 12px;
  font-family: inherit;
  color: #0F172A;
}
.kb-deliverable-input:focus {
  outline: none;
}

/* Milestone 12 (secret-sauce): Sprint Readiness & Focus Strip */
.kb-pulse-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 16px;
  padding: 10px 14px;
  background: #FFFFFF;
  border: 1px solid #DDE3EA;
  border-radius: 10px;
}
.kb-pulse-progress {
  flex: 1;
  min-width: 220px;
}
.kb-pulse-labels {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 12px;
}
.kb-pulse-heading {
  font-weight: 700;
  color: #334155;
}
.kb-pulse-stat {
  font-weight: 600;
  color: #0E9384;
}
.kb-progress-track {
  height: 7px;
  background: #E2E8F0;
  border-radius: 999px;
  overflow: hidden;
}
.kb-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0E9384, #14B8A6);
  border-radius: 999px;
  transition: width 0.25s ease;
}
.kb-pulse-chips {
  display: flex;
  align-items: center;
  gap: 10px;
}
.kb-pulse-chip {
  padding: 5px 10px;
  font-size: 12px;
  color: #475569;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
}
.kb-urgent-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  color: #B45309;
  background: #FFFBEB;
  border: 1px solid #FDE68A;
  border-radius: 8px;
  cursor: pointer;
}
.kb-urgent-toggle:hover {
  background: #FEF3C7;
}
.kb-urgent-toggle.is-active {
  color: #FFFFFF;
  background: #E11D48;
  border-color: #E11D48;
}

/* Buttons */
.kb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  font-family: inherit;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
}
.kb-btn-sm {
  padding: 6px 11px;
  font-size: 12px;
}
.kb-btn:focus-visible { outline: 2px solid #0E9384; outline-offset: 2px; }
.kb-btn-primary { background: #0E9384; color: #FFFFFF; }
.kb-btn-primary:hover { background: #0B7A6E; }
.kb-btn-secondary { background: #FFFFFF; color: #334155; border-color: #CBD5E1; }
.kb-btn-secondary:hover:not(:disabled) { background: #F1F5F9; }
.kb-btn-danger { background: #FFFFFF; color: #E11D48; border-color: #FECDD3; }
.kb-btn-danger:hover { background: #FFF1F2; }

/* Toast */
.kb-toast {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 60;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 500;
  color: #FFFFFF;
  background: #0F172A;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25);
  animation: kb-toast-in 0.2s ease-out;
}
@keyframes kb-toast-in {
  from { opacity: 0; transform: translate(-50%, -8px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* Board */
.kb-board-wrap { overflow-x: auto; padding-bottom: 8px; }
.kb-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(265px, 1fr));
  gap: 16px;
  align-items: start;
}
.kb-column {
  background: #E9EDF2;
  border: 1px solid #DDE3EA;
  border-radius: 8px;
  padding: 10px;
  min-height: 220px;
}
.kb-column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 12px;
}
.kb-column-title { margin: 0; font-size: 14px; font-weight: 700; color: #1E293B; }
.kb-count {
  min-width: 24px;
  padding: 1px 8px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  color: #475569;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 999px;
}
.kb-empty {
  margin: 24px 0;
  text-align: center;
  font-size: 13px;
  color: #94A3B8;
}

/* Cards: colored top edge by type + due-date tinting */
.kb-card {
  display: block;
  margin-bottom: 10px;
  padding: 12px 14px 14px;
  background: #FFFFFF;
  border: 1px solid #DDE3EA;
  border-top: 3px solid #0284C7;
  border-radius: 6px;
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.15s ease, background 0.15s ease;
}
.kb-card-bug { border-top-color: #E11D48; }
.kb-card-feature { border-top-color: #0284C7; }
.kb-card:hover {
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.1);
  transform: translateY(-1px);
}
.kb-card:focus-visible { outline: 2px solid #0E9384; outline-offset: 2px; }

/* Milestone 8: Due-date automatic card tints */
.kb-card.due-safe {
  background: #F4FBF8;
  border-color: #BBE7D8;
}
.kb-card.due-warning {
  background: #FFFBEB;
  border-color: #FDE68A;
}
.kb-card.due-overdue {
  background: #FFF5F6;
  border-color: #FECDD3;
}
.kb-card.due-neutral {
  background: #F8FAFC;
  border-color: #E2E8F0;
}

.kb-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.kb-card-badges {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.kb-task-id { font-size: 12px; font-weight: 600; color: #64748B; }
.kb-tool-pill {
  padding: 2px 7px;
  font-size: 10px;
  font-weight: 600;
  color: #475569;
  background: #F1F5F9;
  border: 1px solid #E2E8F0;
  border-radius: 999px;
}
.kb-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 999px;
}
.kb-badge-feature { color: #0284C7; background: #E0F2FE; }
.kb-badge-bug { color: #E11D48; background: #FFE4E6; }

.kb-card-title {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: #0F172A;
}
.kb-card-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: #475569;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.kb-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 10px;
}

/* Milestone 10: Copy Context button + Milestone 12 Stage Advance button */
.kb-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  font-size: 11px;
  font-weight: 600;
  font-family: inherit;
  color: #334155;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 5px;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.kb-copy-btn:hover {
  color: #0E9384;
  border-color: #0E9384;
  background: #F0FDF9;
}
.kb-advance-btn {
  padding: 3px 7px;
  font-size: 11px;
  font-weight: 600;
  font-family: inherit;
  color: #0F766E;
  background: #F0FDF9;
  border: 1px solid #99F6E4;
  border-radius: 5px;
  cursor: pointer;
}
.kb-advance-btn:hover {
  background: #CCFBF1;
}

.kb-card-bottom {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(203, 213, 225, 0.55);
}
.kb-avatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font-size: 11px;
  font-weight: 700;
  border-radius: 50%;
}
.kb-due {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #64748B;
}
.kb-due-pill {
  padding: 2px 6px;
  border-radius: 5px;
  font-weight: 600;
}
.kb-due-pill.due-safe {
  color: #0F766E;
  background: #CCFBF1;
}
.kb-due-pill.due-warning {
  color: #B45309;
  background: #FEF3C7;
}
.kb-due-pill.due-overdue {
  color: #BE123C;
  background: #FFE4E6;
}
.kb-due-pill.due-neutral {
  color: #64748B;
  background: #E2E8F0;
}
.kb-handoff {
  flex-shrink: 0;
  max-width: 116px;
  padding: 4px 6px;
  font-size: 12px;
  font-family: inherit;
  color: #475569;
  background: #FFFFFF;
  border: 1px solid #DDE3EA;
  border-radius: 6px;
  cursor: pointer;
}
.kb-handoff:hover { background: #F1F5F9; }
.kb-handoff:focus { outline: 2px solid #0E9384; outline-offset: 1px; }

/* Command Palette (Milestone 12 Secret Sauce) */
.kb-palette {
  width: 100%;
  max-width: 600px;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.3);
  overflow: hidden;
}
.kb-palette-search {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid #E2E8F0;
  color: #64748B;
}
.kb-palette-input {
  flex: 1;
  border: none;
  font-size: 14px;
  font-family: inherit;
  color: #0F172A;
}
.kb-palette-input:focus { outline: none; }
.kb-palette-esc {
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 700;
  color: #64748B;
  background: #F1F5F9;
  border: 1px solid #CBD5E1;
  border-radius: 4px;
  cursor: pointer;
}
.kb-palette-list {
  max-height: 360px;
  overflow-y: auto;
  padding: 8px;
}
.kb-palette-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
}
.kb-palette-item:hover {
  background: #F8FAFC;
}
.kb-palette-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.kb-palette-title {
  font-size: 13px;
  font-weight: 600;
  color: #0F172A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kb-palette-sub {
  font-size: 11px;
  color: #64748B;
}
.kb-palette-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Form inputs (sidebar and modal) */
.kb-input {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 8px 10px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 400;
  color: #0F172A;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 8px;
}
.kb-input:focus {
  outline: none;
  border-color: #0E9384;
  box-shadow: 0 0 0 3px rgba(14, 147, 132, 0.2);
}

/* Modal */
.kb-overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}
.kb-modal {
  width: 100%;
  max-width: 560px;
  max-height: 92vh;
  overflow-y: auto;
  padding: 24px;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.25);
}
.kb-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.kb-modal-title { margin: 0; font-size: 18px; font-weight: 700; }
.kb-label {
  display: block;
  margin-bottom: 14px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}
.kb-context-label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.kb-context-updated {
  font-size: 11px;
  font-weight: 500;
  color: #64748B;
}
.kb-textarea { min-height: 74px; resize: vertical; }
.kb-context-textarea {
  min-height: 145px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.5;
  background: #F8FAFC;
}
.kb-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.kb-modal-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; }

/* Responsive adjustments */
@media (max-width: 1024px) {
  .kb-deliverables-grid {
    grid-template-columns: repeat(2, minmax(180px, 1fr));
  }
}
@media (max-width: 900px) {
  .kb-layout { flex-direction: column; }
  .kb-sidebar {
    position: static;
    width: 100%;
    min-height: 0;
    border-right: none;
    border-bottom: 1px solid #E2E8F0;
  }
  .kb-main { width: 100%; padding: 16px; }
}
@media (max-width: 720px) {
  .kb-board { grid-template-columns: 1fr; }
  .kb-row { grid-template-columns: 1fr; gap: 0; }
  .kb-deliverables-grid { grid-template-columns: 1fr; }
}
`

export default App