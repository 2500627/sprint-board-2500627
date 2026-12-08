import { useState, useEffect } from 'react';

const INITIAL_TASKS = [
  { id: 1, title: 'Design Sprint Architecture', desc: 'Set up React Vite structure and Kanban state model', priority: 'High', tag: 'Setup', status: 'Done' },
  { id: 2, title: 'Implement Task Creation Form', desc: 'Allow adding tasks with title, description, priority & tag', priority: 'High', tag: 'Feature', status: 'Done' },
  { id: 3, title: 'Build Search & Priority Filter', desc: 'Filter sprint backlog in real time by keyword and priority', priority: 'Medium', tag: 'UI/UX', status: 'In Progress' },
  { id: 4, title: 'Add Drag & Drop + Quick Move', desc: 'Move cards smoothly across To Do, In Progress, and Done', priority: 'High', tag: 'Core', status: 'In Progress' },
  { id: 5, title: 'Configure GitHub Actions CI', desc: 'Automate Vite production build checks on push', priority: 'Medium', tag: 'DevOps', status: 'To Do' },
  { id: 6, title: 'Write Sprint Documentation', desc: 'Finalize README and verify localStorage persistence', priority: 'Low', tag: 'Docs', status: 'To Do' }
];

const COLUMNS = ['To Do', 'In Progress', 'Done'];

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('sprint_board_2500627');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [tag, setTag] = useState('Feature');
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('All');
  const [draggedId, setDraggedId] = useState(null);

  useEffect(() => {
    localStorage.setItem('sprint_board_2500627', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newTask = {
      id: Date.now(),
      title: title.trim(),
      desc: desc.trim() || 'No description provided.',
      priority,
      tag: tag.trim() || 'General',
      status: 'To Do'
    };
    setTasks([newTask, ...tasks]);
    setTitle('');
    setDesc('');
  };

  const moveTask = (id, dir) => {
    setTasks(tasks.map(t => {
      if (t.id !== id) return t;
      const idx = COLUMNS.indexOf(t.status);
      const nextIdx = Math.max(0, Math.min(COLUMNS.length - 1, idx + dir));
      return { ...t, status: COLUMNS[nextIdx] };
    }));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const onDropColumn = (status) => {
    if (draggedId === null) return;
    setTasks(tasks.map(t => (t.id === draggedId ? { ...t, status } : t)));
    setDraggedId(null);
  };

  const resetBoard = () => {
    setTasks(INITIAL_TASKS);
    localStorage.setItem('sprint_board_2500627', JSON.stringify(INITIAL_TASKS));
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || t.tag.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = filterPriority === 'All' || t.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const doneCount = tasks.filter(t => t.status === 'Done').length;
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Agile Sprint Board</h1>
          <p className="subtitle">Sprint #1 • Student ID: 2500627</p>
        </div>
        <div className="stats-box">
          <div className="stats-text">
            <span>Completed: <strong>{doneCount}/{tasks.length}</strong></span>
            <span><strong>{progress}%</strong></span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </header>

      <section className="controls-grid">
        <form className="card add-form" onSubmit={addTask}>
          <h3>+ New Sprint Task</h3>
          <div className="form-row">
            <input
              type="text"
              placeholder="Task title (e.g., Integrate API)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <input
              type="text"
              placeholder="Tag (e.g., UI, API)"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="tag-input"
            />
          </div>
          <div className="form-row">
            <input
              type="text"
              placeholder="Short acceptance criteria or description..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <button type="submit" className="btn-primary">Add to Backlog</button>
          </div>
        </form>

        <div className="card filter-box">
          <h3>Filter & Actions</h3>
          <input
            type="text"
            placeholder="Search by title or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="filter-row">
            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
              <option value="All">All Priorities</option>
              <option value="High">High Only</option>
              <option value="Medium">Medium Only</option>
              <option value="Low">Low Only</option>
            </select>
            <button type="button" className="btn-secondary" onClick={resetBoard}>Reset Demo</button>
          </div>
        </div>
      </section>

      <main className="board">
        {COLUMNS.map((col, colIdx) => {
          const colTasks = filteredTasks.filter(t => t.status === col);
          return (
            <div
              key={col}
              className="column"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDropColumn(col)}
            >
              <div className="col-header">
                <h2>{col}</h2>
                <span className="badge">{colTasks.length}</span>
              </div>
              <div className="task-list">
                {colTasks.length === 0 ? (
                  <div className="empty">Drop tasks here</div>
                ) : (
                  colTasks.map(task => (
                    <article
                      key={task.id}
                      className="task-card"
                      draggable
                      onDragStart={() => setDraggedId(task.id)}
                    >
                      <div className="task-top">
                        <span className={`pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                        <span className="tag">#{task.tag}</span>
                      </div>
                      <h4>{task.title}</h4>
                      <p>{task.desc}</p>
                      <div className="task-actions">
                        <button
                          disabled={colIdx === 0}
                          onClick={() => moveTask(task.id, -1)}
                          title="Move Left"
                        >←</button>
                        <button
                          disabled={colIdx === COLUMNS.length - 1}
                          onClick={() => moveTask(task.id, 1)}
                          title="Move Right"
                        >→</button>
                        <button className="btn-del" onClick={() => deleteTask(task.id)} title="Delete">✕</button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
