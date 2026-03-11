"use client";
import { useState, useRef, useEffect, useCallback } from "react";

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

function formatDisplayDate(dateStr) {
  const today = formatDate(new Date());
  const tomorrow = formatDate(new Date(Date.now() + 86400000));
  const yesterday = formatDate(new Date(Date.now() - 86400000));
  if (dateStr === today) return "Today";
  if (dateStr === tomorrow) return "Tomorrow";
  if (dateStr === yesterday) return "Yesterday";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function formatFullDate(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

// Simple storage helper — uses localStorage for persistence
function loadTasks() {
  try {
    const raw = localStorage.getItem("daily-todo-tasks");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem("daily-todo-tasks", JSON.stringify(tasks));
  } catch {
    // storage full or unavailable
  }
}

function TaskItem({ task, onToggle, onDelete, onUpdateNote, onUpdateDate }) {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState(task.note || "");
  const noteRef = useRef(null);

  useEffect(() => { setNote(task.note || ""); }, [task.note]);
  useEffect(() => { if (expanded && noteRef.current) noteRef.current.focus(); }, [expanded]);

  return (
    <div style={{
      background: task.done ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)",
      borderRadius: 14, marginBottom: 10,
      border: "1px solid rgba(255,255,255,0.07)",
      transition: "all 0.3s cubic-bezier(.4,0,.2,1)",
      opacity: task.done ? 0.5 : 1,
      transform: task.done ? "scale(0.98)" : "scale(1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", cursor: "pointer" }}
        onClick={() => setExpanded(!expanded)}>
        <div onClick={(e) => { e.stopPropagation(); onToggle(task.id); }}
          style={{
            width: 26, height: 26, borderRadius: 8,
            border: task.done ? "2px solid #6ee7a0" : "2px solid rgba(255,255,255,0.2)",
            background: task.done ? "linear-gradient(135deg, #6ee7a0, #34d399)" : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, cursor: "pointer", transition: "all 0.25s ease",
          }}>
          {task.done && (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="#1a1a2e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
        <span style={{
          flex: 1, fontSize: 16, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
          color: task.done ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.88)",
          textDecoration: task.done ? "line-through" : "none", letterSpacing: "0.01em", lineHeight: 1.4,
        }}>{task.text}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {task.note && !expanded && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f0c674", opacity: 0.7 }}/>}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
            style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s ease", opacity: 0.3 }}>
            <path d="M4 6L8 10L12 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      <div style={{ maxHeight: expanded ? 280 : 0, overflow: "hidden", transition: "max-height 0.3s cubic-bezier(.4,0,.2,1)" }}>
        <div style={{ padding: "0 18px 14px 58px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ opacity: 0.4 }}>
              <rect x="1" y="2.5" width="12" height="10" rx="2" stroke="white" strokeWidth="1.2"/>
              <path d="M1 5.5H13" stroke="white" strokeWidth="1.2"/>
              <path d="M4.5 1V3.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M9.5 1V3.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <input type="date" value={task.date}
              onChange={(e) => onUpdateDate(task.id, e.target.value)}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8, padding: "6px 10px", color: "rgba(255,255,255,0.6)",
                fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none", colorScheme: "dark",
              }}/>
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans', sans-serif" }}>
              {formatDisplayDate(task.date)}
            </span>
          </div>
          <textarea ref={noteRef} value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => onUpdateNote(task.id, note)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Add a note..." rows={2}
            style={{
              width: "100%", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10,
              padding: "10px 12px", color: "rgba(255,255,255,0.65)",
              fontSize: 14, fontFamily: "'DM Sans', sans-serif",
              resize: "vertical", outline: "none", lineHeight: 1.5, boxSizing: "border-box",
            }}/>
          <button onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            style={{
              marginTop: 8, background: "none", border: "none",
              color: "rgba(255,100,100,0.5)", fontSize: 13,
              fontFamily: "'DM Sans', sans-serif", cursor: "pointer", padding: "4px 0",
            }}>Remove task</button>
        </div>
      </div>
    </div>
  );
}

function DayPill({ dateStr, isSelected, taskCount, doneCount, onClick }) {
  const d = new Date(dateStr + "T12:00:00");
  const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
  const dayNum = d.getDate();
  const isToday = dateStr === formatDate(new Date());

  return (
    <button onClick={onClick} style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
      padding: "10px 12px", borderRadius: 12,
      border: isSelected ? "1.5px solid rgba(99,102,241,0.5)" : "1.5px solid transparent",
      background: isSelected ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.03)",
      cursor: "pointer", minWidth: 52, transition: "all 0.2s ease", flexShrink: 0,
    }}>
      <span style={{
        fontSize: 11, fontWeight: 600,
        color: isSelected ? "rgba(129,140,248,0.9)" : "rgba(255,255,255,0.3)",
        textTransform: "uppercase", letterSpacing: "0.05em", fontFamily: "'DM Sans', sans-serif",
      }}>{dayName}</span>
      <span style={{
        fontSize: 18, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", lineHeight: 1,
        color: isSelected ? "rgba(255,255,255,0.95)" : isToday ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.4)",
      }}>{dayNum}</span>
      {taskCount > 0 && (
        <div style={{ display: "flex", gap: 3, marginTop: 2 }}>
          {Array.from({ length: Math.min(taskCount, 4) }).map((_, i) => (
            <div key={i} style={{
              width: 5, height: 5, borderRadius: "50%",
              background: i < doneCount ? "#6ee7a0" : isSelected ? "rgba(129,140,248,0.6)" : "rgba(255,255,255,0.2)",
            }}/>
          ))}
        </div>
      )}
    </button>
  );
}

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [newTaskDate, setNewTaskDate] = useState(formatDate(new Date()));
  const [ready, setReady] = useState(false);
  const inputRef = useRef(null);

  // Load tasks from localStorage on mount
  useEffect(() => {
    setTasks(loadTasks());
    setReady(true);
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    if (ready) saveTasks(tasks);
  }, [tasks, ready]);

  useEffect(() => { setNewTaskDate(selectedDate); }, [selectedDate]);

  const getDayRange = () => {
    const days = [];
    const now = new Date();
    for (let i = -3; i <= 10; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      days.push(formatDate(d));
    }
    return days;
  };

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    const task = { id: generateId(), text, done: false, note: "", date: newTaskDate };
    setTasks((prev) => [...prev, task]);
    setInput("");
    setSelectedDate(newTaskDate);
    inputRef.current?.focus();
  };

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const updateNote = (id, note) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, note } : t)));
  };

  const updateDate = (id, date) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, date } : t)));
  };

  const clearDone = () => {
    setTasks((prev) => prev.filter((t) => !(t.done && t.date === selectedDate)));
  };

  const moveOverdue = () => {
    const todayStr = formatDate(new Date());
    setTasks((prev) => prev.map((t) => (!t.done && t.date < todayStr) ? { ...t, date: todayStr } : t));
  };

  const today = formatDate(new Date());
  const dayTasks = tasks.filter((t) => t.date === selectedDate);
  const doneCount = dayTasks.filter((t) => t.done).length;
  const totalCount = dayTasks.length;
  const progress = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;
  const overdueTasks = tasks.filter((t) => !t.done && t.date < today);
  const dayRange = getDayRange();

  if (!ready) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #0f0f1a 0%, #1a1a2e 40%, #16213e 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", fontSize: 16,
      }}>Loading...</div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0f0f1a 0%, #1a1a2e 40%, #16213e 100%)",
      display: "flex", justifyContent: "center", padding: "40px 16px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{
            fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 700,
            color: "rgba(255,255,255,0.92)", margin: 0, letterSpacing: "-0.02em", lineHeight: 1.2,
          }}>{formatDisplayDate(selectedDate)}</h1>
          <p style={{
            fontSize: 15, color: "rgba(255,255,255,0.35)", margin: "6px 0 0 0",
            fontWeight: 500, letterSpacing: "0.02em",
          }}>{formatFullDate(selectedDate)}</p>
        </div>

        {/* Week strip */}
        <div style={{
          display: "flex", gap: 8, overflowX: "auto", marginBottom: 28,
          paddingBottom: 4, scrollbarWidth: "none",
        }}>
          {dayRange.map((dateStr) => {
            const dt = tasks.filter((t) => t.date === dateStr);
            return (
              <DayPill key={dateStr} dateStr={dateStr}
                isSelected={dateStr === selectedDate}
                taskCount={dt.length}
                doneCount={dt.filter((t) => t.done).length}
                onClick={() => setSelectedDate(dateStr)}
              />
            );
          })}
        </div>

        {/* Progress */}
        {totalCount > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", fontWeight: 500 }}>
                {doneCount} of {totalCount} done
              </span>
              <span style={{
                fontSize: 13, fontWeight: 600,
                color: progress === 100 ? "#6ee7a0" : "rgba(255,255,255,0.35)",
              }}>{Math.round(progress)}%</span>
            </div>
            <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 10, overflow: "hidden" }}>
              <div style={{
                height: "100%", width: `${progress}%`, borderRadius: 10,
                background: progress === 100
                  ? "linear-gradient(90deg, #6ee7a0, #34d399)"
                  : "linear-gradient(90deg, #818cf8, #6366f1)",
                transition: "width 0.5s cubic-bezier(.4,0,.2,1)",
              }}/>
            </div>
          </div>
        )}

        {/* Input */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <input ref={inputRef} type="text" value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              placeholder="Add a task..."
              style={{
                flex: 1, padding: "14px 18px",
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12, color: "rgba(255,255,255,0.88)",
                fontSize: 15, fontFamily: "'DM Sans', sans-serif", outline: "none",
                transition: "border-color 0.2s ease",
              }}
              onFocus={(e) => (e.target.style.borderColor = "rgba(99,102,241,0.5)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
            />
            <button onClick={addTask} style={{
              padding: "14px 20px",
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              border: "none", borderRadius: 12, color: "white",
              fontSize: 15, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
              cursor: "pointer", transition: "transform 0.15s ease", whiteSpace: "nowrap",
            }}
              onMouseDown={(e) => (e.target.style.transform = "scale(0.95)")}
              onMouseUp={(e) => (e.target.style.transform = "scale(1)")}
            >Add</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 2 }}>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" style={{ opacity: 0.3 }}>
              <rect x="1" y="2.5" width="12" height="10" rx="2" stroke="white" strokeWidth="1.2"/>
              <path d="M1 5.5H13" stroke="white" strokeWidth="1.2"/>
              <path d="M4.5 1V3.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M9.5 1V3.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <input type="date" value={newTaskDate}
              onChange={(e) => setNewTaskDate(e.target.value)}
              style={{
                background: "none", border: "none", color: "rgba(255,255,255,0.4)",
                fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none",
                colorScheme: "dark", cursor: "pointer",
              }}/>
            {newTaskDate !== selectedDate && (
              <span style={{ fontSize: 12, color: "rgba(129,140,248,0.6)", fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>
                → Adding to {formatDisplayDate(newTaskDate)}
              </span>
            )}
          </div>
        </div>

        {/* Overdue banner */}
        {overdueTasks.length > 0 && selectedDate === today && (
          <div style={{
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)",
            borderRadius: 12, padding: "12px 16px", marginBottom: 16,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <span style={{ fontSize: 13, color: "rgba(252,165,165,0.8)", fontWeight: 500 }}>
              {overdueTasks.length} overdue task{overdueTasks.length > 1 ? "s" : ""}
            </span>
            <button onClick={moveOverdue}
              style={{
                background: "rgba(239,68,68,0.15)", border: "none", borderRadius: 8,
                padding: "6px 12px", color: "rgba(252,165,165,0.9)",
                fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
              }}>Move to today</button>
          </div>
        )}

        {/* Tasks */}
        {dayTasks.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "60px 20px",
            color: "rgba(255,255,255,0.2)", fontSize: 15,
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>&#9744;</div>
            No tasks for {formatDisplayDate(selectedDate)} — add one above
          </div>
        ) : (
          <div>
            {dayTasks.filter((t) => !t.done).map((task) => (
              <TaskItem key={task.id} task={task}
                onToggle={toggleTask} onDelete={deleteTask}
                onUpdateNote={updateNote} onUpdateDate={updateDate}
              />
            ))}
            {doneCount > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  marginBottom: 10, padding: "0 4px",
                }}>
                  <span style={{
                    fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.2)",
                    textTransform: "uppercase", letterSpacing: "0.08em",
                  }}>Completed</span>
                  <button onClick={clearDone}
                    style={{
                      background: "none", border: "none", color: "rgba(255,255,255,0.25)",
                      fontSize: 13, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", fontWeight: 500,
                    }}>Clear all</button>
                </div>
                {dayTasks.filter((t) => t.done).map((task) => (
                  <TaskItem key={task.id} task={task}
                    onToggle={toggleTask} onDelete={deleteTask}
                    onUpdateNote={updateNote} onUpdateDate={updateDate}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
