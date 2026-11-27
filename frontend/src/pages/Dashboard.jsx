import { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckSquare, Plus, Search, Trash2, Edit3,
  LogOut, LayoutDashboard, Clock, CheckCircle2,
  Circle, X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/tasks`;

function Dashboard() {
  const { user, token, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "",
  });

  const api = axios.create({
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchTasks = async () => {
    try {
      const response = await api.get(API_URL);
      setTasks(response.data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      priority: "Medium",
      dueDate: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || null,
      };

      if (editingId) {
        await api.put(`${API_URL}/${editingId}`, payload);
      } else {
        await api.post(API_URL, payload);
      }

      resetForm();
      fetchTasks();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong.");
    }
  };

  const editTask = (task) => {
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
    });

    setEditingId(task._id);
    setShowForm(true);
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await api.delete(`${API_URL}/${id}`);
      fetchTasks();
    } catch {
      alert("Failed to delete task.");
    }
  };

  const updateStatus = async (task) => {
    const nextStatus =
      task.status === "Pending"
        ? "In Progress"
        : task.status === "In Progress"
        ? "Completed"
        : "Pending";

    try {
      await api.put(`${API_URL}/${task._id}`, {
        status: nextStatus,
      });
      fetchTasks();
    } catch {
      alert("Failed to update status.");
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <CheckSquare size={27} />
          <span>TaskFlow</span>
        </div>

        <div className="sidebar-menu">
          <p className="menu-label">WORKSPACE</p>
          <div className="menu-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">YOUR WORKSPACE</p>
            <h1>My Dashboard</h1>
          </div>

          <button
            className="add-button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            <Plus size={19} /> Add Task
          </button>
        </header>

        <section className="welcome-banner">
          <div>
            <p>HELLO, {user?.name?.toUpperCase()} 👋</p>
            <h2>Let's make today productive.</h2>
            <span>Stay focused and get things done!</span>
          </div>
          <CheckSquare size={65} />
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple"><CheckSquare /></div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <p>Pending</p>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><Circle /></div>
            <p>In Progress</p>
            <h2>{inProgress}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle2 /></div>
            <p>Completed</p>
            <h2>{completed}</h2>
          </div>
        </section>

        <section className="tasks-section">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Manage and track your daily activities.</p>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={19} />
              <input
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Tasks</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {loading ? (
            <p className="empty-state">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <CheckSquare size={42} />
              <h3>No tasks found</h3>
              <p>Add a new task to get started!</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <div className="task-card" key={task._id}>
                  <div className="task-details">
                    <h3>{task.title}</h3>
                    <p>{task.description || "No description"}</p>
                    <div className="task-meta">
                      <span className={`priority ${task.priority.toLowerCase()}`}>
                        {task.priority} Priority
                      </span>
                      <span className={`status ${task.status.toLowerCase().replace(" ", "-")}`}>
                        {task.status}
                      </span>
                      {task.dueDate && (
                        <span>
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="task-actions">
                    <button title="Change status" onClick={() => updateStatus(task)}>
                      <CheckCircle2 size={18} />
                    </button>
                    <button title="Edit task" onClick={() => editTask(task)}>
                      <Edit3 size={18} />
                    </button>
                    <button title="Delete task" onClick={() => deleteTask(task._id)}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="task-modal">
            <div className="modal-heading">
              <h2>{editingId ? "Edit Task" : "Create New Task"}</h2>
              <button onClick={resetForm}><X /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Task Title</label>
              <input
                type="text"
                placeholder="Enter task title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />

              <label>Description</label>
              <textarea
                placeholder="Describe your task..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <label>Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <label>Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="add-button">
                  {editingId ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;