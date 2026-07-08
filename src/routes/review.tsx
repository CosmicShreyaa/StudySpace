import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Layers, Sparkles, Clock, CheckCircle2, RotateCcw } from "lucide-react";
import { cardsApi, type Card } from "../lib/api";

interface ReviewSearch {
  deckId?: string;
}

export const Route = createFileRoute("/review")({
  validateSearch: (search: Record<string, string | undefined>): ReviewSearch => ({
    deckId: search.deckId,
  }),
  head: () => ({
    meta: [
      { title: "Today's Review — StudySpace" },
      { name: "description", content: "Review your due flashcards with spaced repetition." },
    ],
  }),
  component: Review,
});

const grades = [
  { label: "Again", sub: "< 1m", tone: "bg-rose-500/15 text-rose-500 border-rose-500/30" },
  { label: "Hard", sub: "6m", tone: "bg-amber-500/15 text-amber-500 border-amber-500/30" },
  { label: "Good", sub: "1d", tone: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30" },
  { label: "Easy", sub: "4d", tone: "bg-sky-500/15 text-sky-500 border-sky-500/30" },
];

function Review() {
  const { deckId } = useSearch({ from: "/review" });
  const [cards, setCards] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCards() {
      setLoading(true);
      try {
        const data = await cardsApi.list(deckId);
        setCards(data.length > 0 ? data : getFallbackCards());
      } catch (err) {
        console.error("Failed to fetch cards:", err);
        setCards(getFallbackCards());
      } finally {
        setLoading(false);
      }
    }
    fetchCards();
  }, [deckId]);

  const card = cards[idx];
  const progress = useMemo(
    () => (cards.length > 0 ? ((idx + (flipped ? 0.5 : 0)) / cards.length) * 100 : 0),
    [idx, flipped, cards.length],
  );

  const grade = () => {
    if (idx + 1 >= cards.length) {
      setDone(true);
      return;
    }
    setFlipped(false);
    setIdx((i) => i + 1);
  };

  const restart = () => {
    setIdx(0);
    setFlipped(false);
    setDone(false);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex h-80 items-center justify-center rounded-3xl border border-border bg-card/70 shadow-card">
          <p className="text-sm text-muted-foreground">Loading cards...</p>
        </div>
      </main>
    );
  }

  if (!card && !done) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex h-80 flex-col items-center justify-center rounded-3xl border border-border bg-card/70 p-10 text-center shadow-card">
          <CheckCircle2 className="h-12 w-12 text-primary" />
          <h2 className="mt-4 text-2xl font-semibold">No cards to review</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {deckId
              ? "This deck has no cards yet."
              : "No cards found. Create some cards to start reviewing!"}
          </p>
          <Link
            to="/library"
            className="mt-6 rounded-xl bg-gradient-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-glow"
          >
            Go to library
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Exit session
        </Link>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> Review queue
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> ~{Math.max(cards.length - idx, 0)} min left
          </span>
        </div>
      </div>

      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-gradient-primary"
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Card {Math.min(idx + 1, cards.length)} of {cards.length}
      </p>

      <div className="mt-8">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl border border-border bg-card/70 p-10 text-center shadow-card backdrop-blur-sm"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary shadow-glow">
                <CheckCircle2 className="h-8 w-8 text-primary-foreground" />
              </div>
              <h2 className="mt-6 text-3xl font-bold tracking-tight">Session complete</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {cards.length} cards reviewed · streak extended
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl border border-border bg-background/40 p-4">
                  <p className="text-xs text-muted-foreground">Cards</p>
                  <p className="mt-1 text-xl font-semibold">{cards.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/40 p-4">
                  <p className="text-xs text-muted-foreground">Time</p>
                  <p className="mt-1 text-xl font-semibold">~{cards.length} min</p>
                </div>
                <div className="rounded-xl border border-border bg-background/40 p-4">
                  <p className="text-xs text-muted-foreground">Streak</p>
                  <p className="mt-1 text-xl font-semibold">+1</p>
                </div>
              </div>
              <div className="mt-8 flex justify-center gap-2">
                <button
                  onClick={restart}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card/60 px-4 text-sm font-medium hover:bg-card"
                >
                  <RotateCcw className="h-4 w-4" /> Review again
                </button>
                <Link
                  to="/dashboard"
                  className="inline-flex h-10 items-center rounded-xl bg-gradient-primary px-5 text-sm font-medium text-primary-foreground shadow-glow"
                >
                  Back to dashboard
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative"
            >
              <div style={{ perspective: 1400 }}>
                <motion.button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 160, damping: 18 }}
                  className="relative block h-80 w-full rounded-3xl text-left"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-border bg-card p-10 shadow-card"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" /> Question
                    </span>
                    <p className="mt-6 text-center text-5xl font-bold tracking-tight">
                      {card.front}
                    </p>
                    {card.hint && <p className="mt-6 text-xs text-muted-foreground">{card.hint}</p>}
                    <p className="mt-10 text-xs text-muted-foreground">Tap card to reveal answer</p>
                  </div>
                  {/* Back */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-border bg-gradient-primary p-10 text-primary-foreground shadow-glow"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <span className="text-xs uppercase tracking-widest opacity-80">Answer</span>
                    <p className="mt-6 text-center text-4xl font-semibold tracking-tight">
                      {card.back}
                    </p>
                    <p className="mt-10 text-xs opacity-80">How well did you know it?</p>
                  </div>
                </motion.button>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: flipped ? 1 : 0.5, y: 0 }}
                className="mt-6 grid grid-cols-4 gap-2"
              >
                {grades.map((g) => (
                  <motion.button
                    key={g.label}
                    whileHover={flipped ? { y: -3 } : undefined}
                    whileTap={{ scale: 0.96 }}
                    disabled={!flipped}
                    onClick={grade}
                    className={`rounded-xl border px-3 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${g.tone}`}
                  >
                    <span className="block">{g.label}</span>
                    <span className="mt-0.5 block text-[10px] opacity-80">{g.sub}</span>
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

/** Fallback cards used when the API is unreachable or there's no data */
function getFallbackCards(): Card[] {
  return [
    {
      _id: "1",
      deckId: "",
      front: "Aprender",
      back: "To learn",
      hint: "Regular -er verb",
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: new Date().toISOString(),
      createdAt: "",
      updatedAt: "",
    },
    {
      _id: "2",
      deckId: "",
      front: "Ephemeral",
      back: "Lasting for a very short time",
      hint: "Adj., from Greek",
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: new Date().toISOString(),
      createdAt: "",
      updatedAt: "",
    },
    {
      _id: "3",
      deckId: "",
      front: "Mitochondria",
      back: "The powerhouse of the cell",
      hint: "Cell biology",
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: new Date().toISOString(),
      createdAt: "",
      updatedAt: "",
    },
    {
      _id: "4",
      deckId: "",
      front: "useEffect",
      back: "Runs side effects after render in React",
      hint: "React hook",
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: new Date().toISOString(),
      createdAt: "",
      updatedAt: "",
    },
    {
      _id: "5",
      deckId: "",
      front: "Reykjavík",
      back: "Capital of Iceland",
      hint: "Northernmost capital",
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: new Date().toISOString(),
      createdAt: "",
      updatedAt: "",
    },
    {
      _id: "6",
      deckId: "",
      front: "Ubiquitous",
      back: "Present, appearing, or found everywhere",
      hint: "Adj.",
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: new Date().toISOString(),
      createdAt: "",
      updatedAt: "",
    },
  ];
}
