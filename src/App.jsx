import { useState, useEffect } from 'react'

// The four columns of the board. `status` on each task matches one of these ids.
const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
]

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

function App() {
  const [tasks, setTasks] = useState(loadTasks)

  // Save tasks every time they change.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Kanban Board</h1>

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
                <div key={task.id} style={styles.card}>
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
  heading: {
    margin: '0 0 24px',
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
}

export default App