import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Flame,
  Target,
  Clock,
  TrendingUp,
  Trophy,
  BookOpen,
  Play,
  BarChart3,
  Calendar,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { openNewDeck } from "../components/Header";
import { statsApi, decksApi, type Stats, type ActivityData, type Deck } from "../lib/api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — StudySpace" },
      { name: "description", content: "Your daily study overview, streaks, and mastery." },
    ],
  }),
  component: Dashboard,
});

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [topDeck, setTopDeck] = useState<Deck | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, activityData, decks] = await Promise.all([
          statsApi.get(),
          statsApi.activity(),
          decksApi.list({ mine: true }),
        ]);
        setStats(statsData);
        setActivity(activityData);
        // Pick deck with most due cards as "focus deck"
        const sorted = [...decks].sort((a, b) => b.due - a.due);
        setTopDeck(sorted[0] ?? null);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      }
    }
    fetchData();
  }, []);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayName = days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            Good afternoon, learner
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You have{" "}
            <span className="text-foreground font-medium">{stats?.totalDue ?? "..."} cards</span>{" "}
            waiting. Let's keep the streak alive.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openNewDeck}
            className="h-10 rounded-xl border border-border bg-card/60 px-4 text-sm font-medium hover:bg-card"
          >
            + New Deck
          </button>
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/review"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-glow"
            >
              <Play className="h-4 w-4 fill-current" /> Start review
            </Link>
          </motion.div>
        </div>
      </motion.div>

      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          {
            icon: <Flame className="h-4 w-4" />,
            label: "Day streak",
            value: String(stats?.streak ?? "24"),
            trend: `Personal best: ${stats?.longestStreak ?? 41}`,
          },
          {
            icon: <Target className="h-4 w-4" />,
            label: "Due today",
            value: String(stats?.totalDue ?? "155"),
            trend: `Est. ${stats?.todayMinutes ?? 32} min`,
          },
          {
            icon: <Trophy className="h-4 w-4" />,
            label: "Mastery",
            value: `${stats?.avgMastery ?? 72}%`,
            trend: "Average across decks",
          },
          {
            icon: <TrendingUp className="h-4 w-4" />,
            label: "Retention",
            value: `${stats?.retention ?? 94}%`,
            trend: "Above target",
          },
        ].map((s) => (
          <motion.div
            key={s.label}
            variants={item}
            className="rounded-2xl border border-border bg-card/70 p-5 shadow-card backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground">
                {s.icon}
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.trend}</p>
          </motion.div>
        ))}
      </motion.section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-3xl border border-border bg-card/70 p-6 shadow-card backdrop-blur-sm lg:col-span-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Reviews · last 14 days</p>
              <h3 className="mt-1 text-2xl font-semibold">Study rhythm</h3>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <BarChart3 className="h-4 w-4" /> Avg{" "}
              {activity
                ? Math.round(
                    activity.activity.reduce((a, b) => a + b, 0) / activity.activity.length,
                  )
                : 38}{" "}
              / day
            </div>
          </div>
          <div className="mt-8 flex h-48 items-end gap-2">
            {(activity?.activity ?? [12, 20, 8, 32, 24, 45, 38, 52, 41, 60, 48, 72, 65, 58]).map(
              (v, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: `${(v / 72) * 100}%`, opacity: 1 }}
                  transition={{ duration: 0.5, delay: i * 0.03, ease: "easeOut" }}
                  className="flex-1 rounded-t-md bg-gradient-primary"
                  style={{ minHeight: 6 }}
                />
              ),
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-3xl border border-border bg-card/70 p-6 shadow-card backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" /> This week
          </div>
          <h3 className="mt-1 text-2xl font-semibold">On track</h3>
          <div className="mt-6 grid grid-cols-7 gap-1.5">
            {days.map((d, i) => {
              const today = d === todayName;
              return (
                <div key={d} className="flex flex-col items-center gap-1.5">
                  <span className="text-[10px] uppercase text-muted-foreground">{d}</span>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-medium ${
                      today
                        ? "bg-gradient-primary text-primary-foreground shadow-glow"
                        : "border border-border bg-background/40 text-muted-foreground"
                    }`}
                  >
                    {new Date().getDate() - (days.indexOf(d) - days.indexOf(todayName))}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-3xl border border-border bg-card/70 p-6 shadow-card backdrop-blur-sm lg:col-span-2"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Your decks</h3>
            <Link to="/library" className="text-xs text-muted-foreground hover:text-foreground">
              View all
            </Link>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {stats?.totalDecks ?? "..."} decks · {stats?.totalCards ?? "..."} total cards
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="rounded-3xl border border-border bg-card/70 p-6 shadow-card backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BookOpen className="h-4 w-4" /> Focus deck
          </div>
          <h3 className="mt-1 text-2xl font-semibold">{topDeck?.title ?? "All caught up"}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {topDeck
              ? `${topDeck.due} cards due · ${topDeck.mastery}% mastery`
              : "No decks with due cards"}
          </p>
          {topDeck && (
            <>
              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${topDeck.mastery}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-primary"
                />
              </div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="mt-6">
                <Link
                  to="/review"
                  search={{ deckId: topDeck._id }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary py-3 text-sm font-medium text-primary-foreground shadow-glow"
                >
                  <Play className="h-4 w-4 fill-current" /> Study now
                </Link>
              </motion.div>
            </>
          )}
        </motion.div>
      </section>
    </main>
  );
}
