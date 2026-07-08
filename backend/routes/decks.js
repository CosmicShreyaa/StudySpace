import { Router } from "express";
import Deck from "../models/Deck.js";
import Card from "../models/Card.js";

const router = Router();

// GET /api/decks — Get all decks
router.get("/", async (req, res) => {
  try {
    const { tag, mine, search } = req.query;
    const filter = {};

    if (tag && tag !== "All") filter.tag = tag;
    if (mine !== undefined) filter.mine = mine === "true";
    if (search) filter.title = { $regex: search, $options: "i" };

    const decks = await Deck.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: decks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/decks/:id — Get single deck
router.get("/:id", async (req, res) => {
  try {
    const deck = await Deck.findById(req.params.id);
    if (!deck) {
      return res.status(404).json({ success: false, message: "Deck not found" });
    }
    res.json({ success: true, data: deck });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/decks — Create a new deck
router.post("/", async (req, res) => {
  try {
    const { title, tag, hue } = req.body;
    if (!title || !tag) {
      return res.status(400).json({ success: false, message: "Title and tag are required" });
    }

    const deck = await Deck.create({
      title,
      tag,
      hue: hue || getHueForTag(tag),
    });

    res.status(201).json({ success: true, data: deck });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/decks/:id — Update a deck
router.put("/:id", async (req, res) => {
  try {
    const deck = await Deck.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!deck) {
      return res.status(404).json({ success: false, message: "Deck not found" });
    }
    res.json({ success: true, data: deck });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/decks/:id — Delete a deck and its cards
router.delete("/:id", async (req, res) => {
  try {
    const deck = await Deck.findByIdAndDelete(req.params.id);
    if (!deck) {
      return res.status(404).json({ success: false, message: "Deck not found" });
    }
    // Also delete all cards in this deck
    await Card.deleteMany({ deckId: req.params.id });
    res.json({ success: true, message: "Deck and its cards deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Helper: default gradient for a tag
function getHueForTag(tag) {
  const map = {
    Languages: "from-fuchsia-500 to-purple-600",
    Science: "from-cyan-500 to-blue-600",
    Geography: "from-amber-400 to-orange-600",
    Programming: "from-emerald-400 to-teal-600",
    "Test Prep": "from-rose-400 to-pink-600",
    Arts: "from-indigo-400 to-violet-600",
  };
  return map[tag] || "from-fuchsia-500 to-purple-600";
}

export default router;
