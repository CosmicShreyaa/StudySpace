import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useMemo, useState, useEffect, useCallback } from "react";
import { Search, Plus, ChevronRight, Sparkles, Users, TrendingUp } from "lucide-react";
import { openNewDeck } from "../components/Header";
import { decksApi, type Deck } from "../lib/api";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "Library — StudySpace" },
      { name: "description", content: "Browse decks from your collection and the community." },
    ],
  }),
  component: Library,
});

const tabs = ["All", "My decks", "Community"] as const;
const categories = ["All", "Languages", "Science", "Geography", "Programming", "Test Prep", "Arts"];

function Library() {
  const [allDecks, setAllDecks] = useState<Deck[]>([]);
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDecks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await decksApi.list();
      setAllDecks(data);
    } catch (err) {
      console.error("Failed to fetch decks:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDecks();
  }, [fetchDecks]);

  const decks = useMemo(() => {
    return allDecks.filter((d) => {
      if (tab === "My decks" && !d.mine) return false;
      if (tab === "Community" && d.mine) return false;
      if (cat !== "All" && d.tag !== cat) return false;
      if (q && !d.title.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [tab, cat, q, allDecks]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Deck library
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Browse decks</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Study your own collection or discover community-crafted decks.
          </p>
        </div>
        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={openNewDeck}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-primary px-5 text-sm font-medium text-primary-foreground shadow-glow"
        >
          <Plus className="h-4 w-4" /> New Deck
        </motion.button>
      </motion.div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-card/60 p-1">
          {tabs.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 -z-10 rounded-lg bg-gradient-primary shadow-glow"
                    transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  />
                )}
                {t}
              </button>
            );
          })}
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search decks..."
            className="h-11 w-full rounded-xl border border-border bg-card/60 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((c) => {
          const active = cat === c;
          return (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                active
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-card/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      <motion.section layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
            <p className="text-sm text-muted-foreground">Loading decks...</p>
          </div>
        )}

        {!loading &&
          decks.map((d, i) => (
            <motion.article
              key={d._id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card/70 p-5 shadow-card backdrop-blur-sm"
            >
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${d.hue}`} />
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-border bg-background/40 px-2.5 py-0.5 text-xs text-muted-foreground">
                  {d.tag}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  {d.mine ? null : <Users className="h-3 w-3" />} {d.cards} cards
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold leading-snug">{d.title}</h3>

              {d.mine ? (
                <>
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
                    <span className="text-xs font-medium text-foreground">Continue studying</span>
                    <Link
                      to="/review"
                      search={{ deckId: d._id }}
                      className="inline-flex items-center gap-1 rounded-lg bg-background/60 px-3 py-1.5 text-xs font-medium transition-colors group-hover:bg-gradient-primary group-hover:text-primary-foreground"
                    >
                      Study <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Community-crafted deck, ready to add to your collection.
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <TrendingUp className="h-3.5 w-3.5" /> Trending
                    </span>
                    <button className="inline-flex items-center gap-1 rounded-lg bg-background/60 px-3 py-1.5 text-xs font-medium transition-colors group-hover:bg-gradient-primary group-hover:text-primary-foreground">
                      Add deck <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}
            </motion.article>
          ))}

        {!loading && decks.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
            <p className="text-sm text-muted-foreground">No decks match your filters.</p>
          </div>
        )}
      </motion.section>
    </main>
  );
}
