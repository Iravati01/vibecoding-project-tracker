import { useState, useEffect } from 'react'

// The four columns of the board. `status` on each task matches one of these ids.
const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
]

const TYPES = ['feature', 'bug']
const ASSIGNEES = ['Iravati Dhavale', 'Cursor', 'Claude']

const STORAGE_KEY = 'kanban-tasks'

// Sample tasks, used only when localStorage has nothing saved yet.
const SAMPLE_TASKS = [
  {
    id: 1,
    title: 'Design login page',
    description: 'Sketch and build the login form with email and password.',
    type: 'feature',
    status: 'todo',
    assignee: 'Iravati Dhavale',
    dueDate: '2026-12-18',
    createdDate: '2026-12-10',
  },
  {
    id: 2,
    title: 'Fix broken save button',
    description: 'The save button does nothing on the settings screen.',
    type: 'bug',
    status: 'in-progress',
    assignee: 'Cursor',
    dueDate: '2026-12-14',
    createdDate: '2026-12-08',
  },
  {
    id: 3,
    title: 'Add dark mode',
    description: 'Let users switch between light and dark themes.',
    type: 'feature',
    status: 'review',
    assignee: 'Claude',
    dueDate: '2026-12-20',
    createdDate: '2026-12-05',
  },
  {
    id: 4,
    title: 'Fix typo on homepage',
    description: 'The hero heading has a spelling mistake.',
    type: 'bug',
    status: 'done',
    assignee: 'Iravati Dhavale',
    dueDate: '2026-12-09',
    createdDate: '2026-12-03',
  },
]

// Read tasks from localStorage. If nothing is saved (or it's broken), use the samples.
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('Could not read tasks from localStorage:', error)
  }
  return SAMPLE_TASKS
}

// Today's date as YYYY-MM-DD (the format date inputs use).
function today() {
  return new Date().toLocaleDateString('en-CA')
}

// A blank form for creating a new task.
function emptyForm() {
  return {
    title: '',
    description: '',
    type: 'feature',
    status: 'todo',
    assignee: ASSIGNEES[0],
    dueDate: '',
    createdDate: today(),
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)

  // Modal state:
  // - isModalOpen: is the modal visible?
  // - editingId: null means "creating a new task", otherwise the id of the task being edited
  // - form: the values currently typed into the modal fields
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm())

  // Save tasks every time they change (create, edit, move, delete).
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  // Open the modal empty, to create a task.
  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm())
    setIsModalOpen(true)
  }

  // Open the modal filled in with an existing task, to edit it.
  function openEditModal(task) {
    setEditingId(task.id)
    setForm({ ...task })
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
  }

  // Runs whenever any field in the modal changes.
  function handleChange(event) {
    const { name, value } = event.target
    setForm({ ...form, [name]: value })
  }

  // Save button: add a new task, or update the one being edited.
  function handleSave(event) {
    event.preventDefault()

    if (form.title.trim() === '') {
      return
    }

    if (editingId === null) {
      const newTask = { ...form, title: form.title.trim(), id: Date.now() }
      setTasks([...tasks, newTask])
    } else {
      setTasks(
        tasks.map((task) =>
          task.id === editingId
            ? { ...form, title: form.title.trim(), id: editingId }
            : task
        )
      )
    }

    closeModal()
  }

  // Delete button: remove the task being edited.
  function handleDelete() {
    if (!window.confirm('Delete this task?')) {
      return
    }
    setTasks(tasks.filter((task) => task.id !== editingId))
    closeModal()
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.heading}>Kanban Board</h1>
        <button
          type="button"
          style={styles.addButton}
          onClick={openCreateModal}
          aria-label="Add task"
          title="Add task"
        >
          +
        </button>
      </div>

      <div style={styles.board}>
        {COLUMNS.map((column) => {
          // Only show the tasks that belong in this column.
          const columnTasks = tasks.filter((task) => task.status === column.id)

          return (
            <div key={column.id} style={styles.column}>
              <h2 style={styles.columnTitle}>
                {column.label} ({columnTasks.length})
              </h2>

              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  style={styles.card}
                  onClick={() => openEditModal(task)}
                >
                  <strong>{task.title}</strong>
                  <p style={styles.assignee}>{task.assignee}</p>
                  <span
                    style={{
                      ...styles.badge,
                      background: task.type === 'bug' ? '#fde2e2' : '#dbeafe',
                      color: task.type === 'bug' ? '#b91c1c' : '#1d4ed8',
                    }}
                  >
                    {task.type}
                  </span>
                </div>
              ))}
            </div>
          )
        })}
      </div>

      {isModalOpen && (
        <div style={styles.overlay} onClick={closeModal}>
          {/* stopPropagation so clicking inside the modal doesn't close it */}
          <form
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSave}
          >
            <h2 style={styles.modalTitle}>
              {editingId === null ? 'New task' : 'Edit task'}
            </h2>

            <label style={styles.label}>
              Title
              <input
                style={styles.input}
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                autoFocus
              />
            </label>

            <label style={styles.label}>
              Description
              <textarea
                style={{ ...styles.input, minHeight: '70px' }}
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </label>

            <label style={styles.label}>
              Type
              <select
                style={styles.input}
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label style={styles.label}>
              Status
              <select
                style={styles.input}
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

            <label style={styles.label}>
              Assignee
              <select
                style={styles.input}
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

            <label style={styles.label}>
              Due date
              <input
                style={styles.input}
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </label>

            <label style={styles.label}>
              Created date
              <input
                style={styles.input}
                type="date"
                name="createdDate"
                value={form.createdDate}
                onChange={handleChange}
              />
            </label>

            <div style={styles.buttonRow}>
              {/* Delete only makes sense when editing an existing task */}
              {editingId !== null && (
                <button
                  type="button"
                  style={styles.deleteButton}
                  onClick={handleDelete}
                >
                  Delete
                </button>
              )}
              <div style={{ flex: 1 }} />
              <button type="button" style={styles.cancelButton} onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" style={styles.saveButton}>
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

// Simple inline styles to keep everything in one file.
const styles = {
  page: {
    fontFamily: 'system-ui, sans-serif',
    padding: '24px',
    background: '#f5f5f7',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },
  heading: {
    margin: 0,
  },
  addButton: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: 'none',
    background: '#2563eb',
    color: '#ffffff',
    fontSize: '24px',
    lineHeight: 1,
    cursor: 'pointer',
  },
  board: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '16px',
    alignItems: 'start',
  },
  column: {
    background: '#e9e9ee',
    borderRadius: '8px',
    padding: '12px',
  },
  columnTitle: {
    fontSize: '16px',
    margin: '0 0 12px',
  },
  card: {
    background: '#ffffff',
    borderRadius: '6px',
    padding: '12px',
    marginBottom: '10px',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12)',
    cursor: 'pointer',
  },
  assignee: {
    margin: '6px 0 8px',
    fontSize: '14px',
    color: '#555',
  },
  badge: {
    fontSize: '12px',
    padding: '2px 8px',
    borderRadius: '10px',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    boxSizing: 'border-box',
  },
  modal: {
    background: '#ffffff',
    borderRadius: '8px',
    padding: '20px',
    width: '100%',
    maxWidth: '420px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxSizing: 'border-box',
  },
  modalTitle: {
    margin: '0 0 16px',
    fontSize: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    marginBottom: '12px',
  },
  input: {
    display: 'block',
    width: '100%',
    marginTop: '4px',
    padding: '8px',
    fontSize: '14px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  buttonRow: {
    display: 'flex',
    gap: '8px',
    marginTop: '8px',
  },
  saveButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '4px',
    background: '#2563eb',
    color: '#ffffff',
    cursor: 'pointer',
  },
  cancelButton: {
    padding: '8px 16px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    background: '#ffffff',
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '4px',
    background: '#dc2626',
    color: '#ffffff',
    cursor: 'pointer',
  },
}

export default App 