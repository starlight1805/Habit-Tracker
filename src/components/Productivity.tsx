import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { db, auth } from "../firebase";
import { useAuth } from "../context/AuthContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Cell,
} from "recharts";

/* ================= DEFAULT HABITS ================= */

const DEFAULT_HABITS = [
  { name: "Gym", color: "#ef4444" },
  { name: "Upskilling", color: "#3b82f6" },
  { name: "Cardio", color: "#f97316" },
  { name: "No Junk Food", color: "#eab308" },
  { name: "Reading (5 pages)", color: "#8b5cf6" },
  { name: "Sleep ≥ 7 hrs", color: "#6366f1" },
  { name: "Limit Social Media", color: "#ec4899" },
  { name: "Skin Care", color: "#14b8a6" },
  { name: "Hair Care", color: "#84cc16" },
];

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];


const CURRENT_YEAR = new Date().getFullYear();
const START_YEAR = 2025;

const YEARS = Array.from(
  { length: CURRENT_YEAR - START_YEAR + 1 },
  (_, i) => CURRENT_YEAR - i
);


const daysInMonth = (y: number, m: number) =>
  new Date(y, m + 1, 0).getDate();

const dayLabel = (y: number, m: number, d: number) =>
  new Date(y, m, d).toLocaleDateString("en-US", { weekday: "short" });

/* ================= PAGE ================= */

export default function Productivity() {
  const user = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const uid = user.uid;

  const today = new Date();

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const [habits, setHabits] = useState(DEFAULT_HABITS);
  const [data, setData] = useState<any>({});
  const [goals, setGoals] = useState<any>({});

  const [showHabitModal, setShowHabitModal] = useState(false);
  const [newHabit, setNewHabit] = useState("");
  const [newColor, setNewColor] = useState("#22c55e");

  const days = daysInMonth(year, month);
  const docId = `${year}-${String(month + 1).padStart(2, "0")}`;
  
  const canEditDay = (day: number) => {
  const today = new Date();
  const target = new Date(year, month, day);
  
  const diff =
    (today.setHours(0,0,0,0) - target.setHours(0,0,0,0)) /
    (1000 * 60 * 60 * 24);

  return diff === 0 || diff === 1;
};
  /* ================= FETCH ================= */

  useEffect(() => {
    const fetch = async () => {
      const ref = doc(db, "users", uid, "productivity", docId);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const d = snap.data();
        setHabits(d.habits || DEFAULT_HABITS);
        setData(d.data || {});
        setGoals(d.goals || {});
      } else {
        setHabits(DEFAULT_HABITS);
        setData({});
        setGoals({});
      }
    };
    fetch();
  }, [docId, uid]);

  const save = async (d = data, g = goals, h = habits) => {
    await setDoc(
      doc(db, "users", uid, "productivity", docId),
      { data: d, goals: g, habits: h },
      { merge: true }
    );
  };

  /* ================= ACTIONS ================= */

  const toggle = (habit: string, day: number) => {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const updated = {
      ...data,
      [habit]: {
        ...data[habit],
        [key]: !data?.[habit]?.[key],
      },
    };
    setData(updated);
    save(updated);
  };

  const updateGoal = (habit: string, value: number) => {
    const g = { ...goals, [habit]: value };
    setGoals(g);
    save(data, g);
  };

  const addHabit = () => {
    if (!newHabit.trim()) return;
    if (habits.some(h => h.name === newHabit)) return;

    const updated = [...habits, { name: newHabit, color: newColor }];
    setHabits(updated);
    setNewHabit("");
    setNewColor("#22c55e");
    save(data, goals, updated);
  };

  const removeHabit = (name: string) => {
    const updated = habits.filter(h => h.name !== name);
    setHabits(updated);
    save(data, goals, updated);
  };

  /* ================= ANALYTICS ================= */

  const analytics = useMemo(() => {
    let totalDone = 0;
    let totalGoal = 0;

    const habitStats = habits.map(h => {
      let done = 0;
      for (let d = 1; d <= days; d++) {
        const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        if (data?.[h.name]?.[key]) done++;
      }

      const goal = goals?.[h.name] || days;
      totalDone += done;
      totalGoal += goal;

      return {
        ...h,
        done,
        goal,
        percent: Math.round((done / goal) * 100),
      };
    });

    const topHabit = [...habitStats].sort((a, b) => b.percent - a.percent)[0];
    const weakHabit = [...habitStats].sort((a, b) => a.percent - b.percent)[0];
    const goalsHit = habitStats.filter(h => h.done >= h.goal).length;

    return {
      habitStats,
      overallPercent: totalGoal
        ? Math.round((totalDone / totalGoal) * 100)
        : 0,
      topHabit,
      weakHabit,
      goalsHit,
    };
  }, [habits, data, goals, month, year]);

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">

      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-40 backdrop-blur bg-white/80 border-b">
        <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent hover:opacity-80 transition"
          >
            HabitFlow
          </div>


          <div className="flex items-center gap-4">
            {user.photoURL && (
              <img src={user.photoURL} className="w-9 h-9 rounded-full ring-2 ring-indigo-500/40" />
            )}
            <div className="hidden sm:block text-sm">
              <div className="font-medium">{user.displayName}</div>
              <div className="text-slate-500">{user.email}</div>
            </div>
            <button
              onClick={async () => {
                await signOut(auth);
                navigate("/");
              }}
              className="px-3 py-1.5 rounded-lg text-sm border hover:bg-slate-100 transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* ================= CONTENT ================= */}
      <div className="max-w-7xl mx-auto p-6">

        {/* HERO */}
        <div className="mb-10 rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 text-white p-8 shadow-xl">
          <div className="flex flex-wrap justify-between gap-6 items-center">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight">
                Productivity Dashboard
              </h1>
              <p className="text-blue-100 mt-2 text-sm max-w-lg">
                A personal operating system to track habits, measure discipline,
                and improve consistency over time.
              </p>
            </div>

            <div className="flex gap-3 items-center">
              <button
                onClick={() => setShowHabitModal(true)}
                className="bg-white text-indigo-700 px-4 py-2 rounded-xl font-semibold shadow hover:shadow-md transition"
              >
                Manage Habits
              </button>

              <select
                value={month}
                onChange={e => setMonth(+e.target.value)}
                className="rounded-xl px-3 py-2 text-slate-800"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>

              <select
                value={year}
                onChange={e => setYear(+e.target.value)}
                className="rounded-xl px-3 py-2 text-slate-800"
              >
                {YEARS.map(y => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Stat title="Overall Completion" value={`${analytics.overallPercent}%`} />
          <Stat title="Top Habit" value={analytics.topHabit?.name || "-"} />
          <Stat title="Weak Habit" value={analytics.weakHabit?.name || "-"} />
          <Stat title="Goals Hit" value={`${analytics.goalsHit}/${habits.length}`} />
        </div>

        {/* ANALYTICS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <ChartCard title="Goal Achievement per Habit (%)">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart layout="vertical" data={analytics.habitStats}>
                <XAxis type="number" domain={[0, 100]} />
                <YAxis type="category" dataKey="name" width={150} interval={0} />
                <Tooltip />
                <Bar dataKey="percent" radius={[0, 10, 10, 0]}>
                  {analytics.habitStats.map((h, i) => (
                    <Cell key={i} fill={h.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Overall Goal Achievement">
            <RadialBarChart
              width={220}
              height={220}
              innerRadius="70%"
              outerRadius="100%"
              data={[{ value: analytics.overallPercent }]}
              startAngle={90}
              endAngle={-270}
            >
              <RadialBar dataKey="value" fill="#22c55e" />
              <text x={110} y={115} textAnchor="middle" className="text-2xl font-bold">
                {analytics.overallPercent}%
              </text>
            </RadialBarChart>
          </ChartCard>

          <div className="bg-white rounded-2xl shadow p-4">
            <h2 className="font-semibold mb-3">Habit Goal Progress</h2>
            {analytics.habitStats.map(h => (
              <div key={h.name} className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>{h.name}</span>
                  <span>{h.done} / {h.goal}</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(h.percent, 100)}%`, background: h.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow overflow-x-auto">
          <table className="min-w-max text-sm">
            <thead className="bg-slate-100 sticky top-0">
              <tr>
                <th className="sticky left-0 bg-slate-100 px-3 py-2">Habit</th>
                <th className="sticky left-[140px] bg-slate-100 px-3 py-2">Goal</th>

                {Array.from({ length: days }, (_, i) => {
                  const isWeekShade = Math.floor(i / 7) % 2 === 1;

                  return (
                    <th
                      key={i}
                      className={`px-2 py-1 text-center ${
                        isWeekShade ? "bg-slate-50" : ""
                      }`}
                    >
                      <div>{i + 1}</div>
                      <div className="text-xs text-slate-500">
                        {dayLabel(year, month, i + 1)}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {habits.map(h => (
                <tr key={h.name} className="hover:bg-slate-50">
                  <td className="sticky left-0 bg-white px-3 py-2 font-medium">
                    <span
                      className="inline-block w-2 h-2 rounded-full mr-2"
                      style={{ background: h.color }}
                    />
                    {h.name}
                  </td>

                  <td className="sticky left-[140px] bg-white px-3 py-2">
                    <input
                      type="number"
                      value={goals?.[h.name] ?? days}
                      onChange={e => updateGoal(h.name, Number(e.target.value))}
                      className="w-16 border rounded px-2 py-1 text-xs"
                    />
                  </td>

                  {Array.from({ length: days }, (_, i) => {
                    const isWeekShade = Math.floor(i / 7) % 2 === 1;

                    return (
                      <td
                        key={i}
                        className={`text-center ${
                          isWeekShade ? "bg-slate-50" : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!canEditDay(i + 1)}
                          checked={
                            !!data?.[h.name]?.[
                              `${year}-${String(month + 1).padStart(2, "0")}-${String(
                                i + 1
                              ).padStart(2, "0")}`
                            ]
                          }
                          onChange={() => toggle(h.name, i + 1)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>


        {/* MANAGE HABITS MODAL */}
        {showHabitModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6">
              <div className="flex justify-between mb-4">
                <h2 className="text-xl font-semibold">Manage Habits</h2>
                <button onClick={() => setShowHabitModal(false)}>✕</button>
              </div>

              <div className="flex gap-3">
                <input
                  value={newHabit}
                  onChange={e => setNewHabit(e.target.value)}
                  placeholder="Habit name"
                  className="border rounded px-3 py-2 flex-1"
                />
                <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} />
                <button onClick={addHabit} className="bg-black text-white px-4 rounded">
                  Add
                </button>
              </div>

              <div className="mt-6">
                {habits.map(h => (
                  <div key={h.name} className="flex items-center gap-3 mb-2">
                    <span className="w-3 h-3 rounded-full" style={{ background: h.color }} />
                    <span className="flex-1">{h.name}</span>
                    {!DEFAULT_HABITS.some(d => d.name === h.name) && (
                      <button
                        onClick={() => removeHabit(h.name)}
                        className="text-red-500 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

/* ================= HELPERS ================= */

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white rounded-2xl shadow p-5">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="text-3xl font-extrabold mt-1">{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: any) {
  return (
    <div className="bg-white rounded-2xl shadow p-4 h-[360px] flex flex-col">
      <h2 className="font-semibold mb-3">{title}</h2>
      <div className="flex-1 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
