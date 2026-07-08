import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Brain,
  Sparkles,
  Plus,
  Play,
  TrendingUp,
  Flame,
  Target,
  Clock,
  ChevronRight,
  BookOpen,
  Zap,
  Trophy,
  Layers,
  BarChart3,
  Search,
} from "lucide-react";
import { openNewDeck } from "../components/Header";
import { decksApi, statsApi, type Deck, type Stats, type ActivityData } from "../lib/api";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [decksData, statsData, activityData] = await Promise.all([
          decksApi.list(),
          statsApi.get(),
          statsApi.activity(),
        ]);
        setDecks(decksData);
        setStats(statsData);
        setActivity(activityData);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="text-foreground">
      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card/60 p-8 shadow-card backdrop-blur-sm sm:p-12">
          <div className="absolute inset-0 -z-10 bg-gradient-hero opacity-20" />
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Spaced repetition, refined
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Learn anything.
                <br />
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Remember everything.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
                Craft beautiful decks, review at the perfect moment with our adaptive scheduler, and
                watch your mastery graph climb week after week.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/review"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-glow"
                  >
                    <Play className="h-4 w-4 fill-current" /> Start today's review
                  </Link>
                </motion.div>
                <Link
                  to="/library"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/60 px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-card"
                >
                  Browse library <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-6 text-sm">
                <Stat
                  icon={<Flame className="h-4 w-4" />}
                  label="Day streak"
                  value={String(stats?.streak ?? "24")}
                />
                <Stat
                  icon={<Target className="h-4 w-4" />}
                  label="Cards due"
                  value={String(stats?.totalDue ?? "155")}
                />
                <Stat
                  icon={<Clock className="h-4 w-4" />}
                  label="Today"
                  value={`${stats?.todayMinutes ?? "32"} min`}
                />
              </div>
            </div>

            {/* Flashcard mock */}
            <div className="relative mx-auto w-full max-w-sm">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-primary opacity-30 blur-2xl" />
              <div className="relative rotate-[-4deg] rounded-3xl border border-border bg-card p-6 shadow-card">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" /> Spanish · Verbs
                  </span>
                  <span>12 / 40</span>
                </div>
                <div className="mt-8 mb-10 text-center">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">
                    Translate
                  </p>
                  <p className="mt-3 text-4xl font-bold tracking-tight">Aprender</p>
                  <p className="mt-4 text-sm text-muted-foreground">Tap to reveal answer</p>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {["Again", "Hard", "Good", "Easy"].map((l, i) => (
                    <button
                      key={l}
                      className={`rounded-lg py-2 text-xs font-medium transition-colors ${
                        i === 2
                          ? "bg-gradient-primary text-primary-foreground shadow-glow"
                          : "border border-border bg-background/50 text-foreground hover:bg-background"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-6 -right-2 rotate-[6deg] rounded-2xl border border-border bg-card px-4 py-3 text-xs shadow-card">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">Streak +1</p>
                    <p className="text-muted-foreground">24 days strong</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats row */}
        <section id="stats" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            icon={<BookOpen className="h-4 w-4" />}
            label="Total cards"
            value={String(stats?.totalCards ?? "1,273")}
            trend="Across all decks"
          />
          <MetricCard
            icon={<Trophy className="h-4 w-4" />}
            label="Mastery"
            value={`${stats?.avgMastery ?? 72}%`}
            trend="Average across decks"
          />
          <MetricCard
            icon={<TrendingUp className="h-4 w-4" />}
            label="Retention"
            value={`${stats?.retention ?? 94}%`}
            trend="Above target"
          />
          <MetricCard
            icon={<Flame className="h-4 w-4" />}
            label="Longest streak"
            value={`${stats?.longestStreak ?? 41} days`}
            trend="Personal best"
          />
        </section>

        {/* Activity + Session */}
        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-border bg-card/70 p-6 shadow-card backdrop-blur-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Reviews · last 14 days</p>
                <h3 className="mt-1 text-2xl font-semibold">Study rhythm</h3>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
                Averaging{" "}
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
                  <div key={i} className="flex flex-1 flex-col items-center gap-2">
                    <div
                      className="w-full rounded-t-md bg-gradient-primary transition-all hover:opacity-80"
                      style={{ height: `${(v / 72) * 100}%`, minHeight: 6 }}
                    />
                    <span className="text-[10px] text-muted-foreground">{i + 1}</span>
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card/70 p-6 shadow-card backdrop-blur-sm">
            <p className="text-sm text-muted-foreground">Next session</p>
            <h3 className="mt-1 text-2xl font-semibold">Ready when you are</h3>
            <div className="mt-6 space-y-3">
              {[
                { label: "New cards", value: stats?.newCards ?? 12, color: "bg-cyan-500" },
                { label: "Learning", value: stats?.learningCards ?? 34, color: "bg-amber-500" },
                {
                  label: "Due review",
                  value: stats?.dueReviews ?? stats?.totalDue ?? 109,
                  color: "bg-primary",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl border border-border bg-background/40 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className={`h-2.5 w-2.5 rounded-full ${row.color}`} />
                    <span className="text-sm">{row.label}</span>
                  </div>
                  <span className="text-sm font-semibold">{row.value}</span>
                </div>
              ))}
            </div>
            <Link
              to="/review"
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-gradient-primary py-3 text-sm font-medium text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5"
            >
              Begin session
            </Link>
          </div>
        </section>

        {/* Decks */}
        <section id="decks" className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Your decks</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {decks.length > 0
                  ? `${decks.length} active collections · ${decks.reduce((s, d) => s + d.cards, 0)} total cards`
                  : loading
                    ? "Loading..."
                    : "No decks yet"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  placeholder="Search decks..."
                  className="h-10 w-56 rounded-xl border border-border bg-card/60 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              <button
                onClick={openNewDeck}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card/60 px-4 text-sm font-medium transition-colors hover:bg-card"
              >
                <Plus className="h-4 w-4" /> New
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {decks.length === 0 && !loading && (
              <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No decks yet. Create your first one!
                </p>
              </div>
            )}
            {decks.map((d, i) => (
              <motion.article
                key={d._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05, ease: "easeOut" }}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card/70 p-5 shadow-card backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-glow"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${d.hue}`} />
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-border bg-background/40 px-2.5 py-0.5 text-xs text-muted-foreground">
                    {d.tag}
                  </span>
                  <span className="text-xs text-muted-foreground">{d.cards} cards</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold leading-snug">{d.title}</h3>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Mastery</span>
                    <span className="font-medium text-foreground">{d.mastery}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${d.hue}`}
                      style={{ width: `${d.mastery}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span
                    className={`text-xs font-medium ${d.due === 0 ? "text-emerald-500" : "text-foreground"}`}
                  >
                    {d.due === 0 ? "All caught up ✨" : `${d.due} due today`}
                  </span>
                  <Link
                    to="/review"
                    search={{ deckId: d._id }}
                    className="inline-flex items-center gap-1 rounded-lg bg-background/60 px-3 py-1.5 text-xs font-medium transition-colors group-hover:bg-gradient-primary group-hover:text-primary-foreground"
                  >
                    Study <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="review" className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: <Brain className="h-5 w-5" />,
              title: "Adaptive scheduling",
              body: "SM-2 inspired algorithm surfaces the right card at the right moment.",
            },
            {
              icon: <Sparkles className="h-5 w-5" />,
              title: "Beautiful decks",
              body: "Rich formatting, images, and code snippets to make anything stick.",
            },
            {
              icon: <TrendingUp className="h-5 w-5" />,
              title: "Mastery tracking",
              body: "Granular analytics show exactly where to focus your next session.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card/60 p-6 shadow-card backdrop-blur-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">
                {f.icon}
              </div>
              <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </section>

        <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-border pt-8 pb-4 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} StudySpace. Learn beautifully.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-foreground">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground">
              Terms
            </a>
            <a href="#" className="hover:text-foreground">
              Contact
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card/60 text-primary">
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 shadow-card backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{trend}</p>
    </div>
  );
}
