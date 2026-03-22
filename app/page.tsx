"use client";

import { useEffect, useState } from "react";

type Task = {
  text: string;
  done: boolean;
};

export default function MissionPlannerUltimate() {
  const todayStr = () => new Date().toISOString().split("T")[0];

  const [date, setDate] = useState(todayStr());
  const [tasksByDate, setTasksByDate] = useState<Record<string, Task[]>>({});
  const [input, setInput] = useState("");

  const [routine, setRoutine] = useState<Task[]>([]);
  const [routineInput, setRoutineInput] = useState("");

  // LOAD
  useEffect(() => {
    const saved = localStorage.getItem("mission-data");
    if (saved) {
      const parsed = JSON.parse(saved);
      setTasksByDate(parsed.tasks || {});
      setRoutine(parsed.routine || []);
    }
  }, []);

  // SAVE
  useEffect(() => {
    localStorage.setItem(
      "mission-data",
      JSON.stringify({ tasks: tasksByDate, routine })
    );
  }, [tasksByDate, routine]);

  const tasks = tasksByDate[date] || [];

  const addTask = () => {
    if (!input) return;
    setTasksByDate({
      ...tasksByDate,
      [date]: [...tasks, { text: input, done: false }],
    });
    setInput("");
  };

  const toggleTask = (i: number) => {
    const updated = [...tasks];
    updated[i].done = !updated[i].done;
    setTasksByDate({ ...tasksByDate, [date]: updated });
  };

  // STATS
  const allTasks = Object.values(tasksByDate).flat();
  const completed = allTasks.filter((t) => t.done).length;
  const total = allTasks.length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  // HEATMAP
  const last7 = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  });

  const getDayScore = (d: string) => {
    const t = tasksByDate[d] || [];
    if (!t.length) return 0;
    return t.filter((x) => x.done).length / t.length;
  };

  // ROUTINE
  const addRoutine = () => {
    if (!routineInput) return;
    setRoutine([...routine, { text: routineInput, done: false }]);
    setRoutineInput("");
  };

  const toggleRoutine = (i: number) => {
    const updated = [...routine];
    updated[i].done = !updated[i].done;
    setRoutine(updated);
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl text-center mb-4">
        🪖 Ultimate Mission System
      </h1>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Stat label="Progress" value={`${progress}%`} />
        <Stat label="Completed" value={`${completed}/${total}`} />
        <Stat label="Days Active" value={Object.keys(tasksByDate).length} />
      </div>

      {/* HEATMAP */}
      <div className="mb-6">
        <h2 className="mb-2">🔥 Weekly Consistency</h2>
        <div className="flex gap-2">
          {last7.map((d) => {
            const score = getDayScore(d);
            const shade =
              score === 0
                ? "bg-gray-800"
                : score < 0.5
                ? "bg-green-900"
                : "bg-green-500";
            return (
              <div
                key={d}
                className={`w-8 h-8 ${shade}`}
                title={d}
              />
            );
          })}
        </div>
      </div>

      {/* DATE */}
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="mb-4 bg-black border p-2"
      />

      {/* TASKS */}
      <div className="mb-6">
        <h2>🎯 Daily Missions</h2>
        <div className="flex gap-2 my-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mission..."
            className="bg-black border p-2 flex-1"
          />
          <button onClick={addTask} className="bg-green-600 px-4">
            Add
          </button>
        </div>

        {tasks.map((t, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => toggleTask(i)}
            />
            <span className={t.done ? "line-through" : ""}>
              {t.text}
            </span>
          </div>
        ))}
      </div>

      {/* ROUTINE */}
      <div>
        <h2>⏰ Daily Routine</h2>
        <div className="flex gap-2 my-2">
          <input
            value={routineInput}
            onChange={(e) => setRoutineInput(e.target.value)}
            placeholder="5AM Run, 8AM Study..."
            className="bg-black border p-2 flex-1"
          />
          <button onClick={addRoutine} className="bg-green-600 px-4">
            Add
          </button>
        </div>

        {routine.map((r, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="checkbox"
              checked={r.done}
              onChange={() => toggleRoutine(i)}
            />
            <span className={r.done ? "line-through" : ""}>
              {r.text}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 text-sm text-gray-400">
        🌐 Next: connect Firebase for cloud sync
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border p-4 text-center">
      <div className="text-sm text-gray-400">{label}</div>
      <div className="text-lg">{value}</div>
    </div>
  );
}