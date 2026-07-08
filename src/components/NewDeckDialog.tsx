import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { X, Sparkles, BookOpen, Code, Globe, FlaskConical, Music, Languages } from "lucide-react";
import { decksApi } from "../lib/api";

const categories = [
  { icon: Languages, label: "Languages" },
  { icon: FlaskConical, label: "Science" },
  { icon: Globe, label: "Geography" },
  { icon: Code, label: "Programming" },
  { icon: BookOpen, label: "Test Prep" },
  { icon: Music, label: "Arts" },
];

const hueMap: Record<string, string> = {
  Languages: "from-fuchsia-500 to-purple-600",
  Science: "from-cyan-500 to-blue-600",
  Geography: "from-amber-400 to-orange-600",
  Programming: "from-emerald-400 to-teal-600",
  "Test Prep": "from-rose-400 to-pink-600",
  Arts: "from-indigo-400 to-violet-600",
};

export function NewDeckDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState("Languages");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const handleCreate = async () => {
    if (!name.trim() || !selected) return;
    setSaving(true);
    try {
      await decksApi.create({
        title: name.trim(),
        tag: selected,
        hue: hueMap[selected],
      });
      setName("");
      onClose();
      // Reload the page so all components pick up the new deck
      window.location.reload();
    } catch (err) {
      console.error("Failed to create deck:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-background/70 backdrop-blur-md"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-glow"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-primary" />
            <button
              onClick={onClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Create a new deck
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">Give your deck a home</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Name it, pick a category, and start adding cards.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Deck name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                    placeholder="e.g. French Verbs — Present Tense"
                    className="mt-2 h-11 w-full rounded-xl border border-border bg-background/50 px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Category</label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {categories.map((c) => {
                      const Icon = c.icon;
                      const active = selected === c.label;
                      return (
                        <motion.button
                          key={c.label}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => setSelected(c.label)}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition-colors ${
                            active
                              ? "border-transparent bg-gradient-primary text-primary-foreground shadow-glow"
                              : "border-border bg-background/40 text-foreground hover:bg-background"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {c.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-end gap-2">
                <button
                  onClick={onClose}
                  className="h-10 rounded-xl border border-border bg-background/50 px-4 text-sm font-medium text-foreground transition-colors hover:bg-background"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCreate}
                  disabled={!name.trim() || saving}
                  className="h-10 rounded-xl bg-gradient-primary px-5 text-sm font-medium text-primary-foreground shadow-glow disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create deck"}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
