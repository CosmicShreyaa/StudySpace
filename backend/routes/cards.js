import { Router } from "express";
import Card from "../models/Card.js";
import Deck from "../models/Deck.js";

const router = Router();

// GET /api/cards — Get all cards (with optional deckId filter)
router.get("/", async (req, res) => {
  try {
    const { deckId, due } = req.query;
    const filter = {};

    if (deckId) filter.deckId = deckId;
    if (due === "true") {
      filter.dueDate = { $lte: new Date() };
    }

    const cards = await Card.find(filter).sort({ createdAt: 1 });
    res.json({ success: true, data: cards, count: cards.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/cards/:id — Get single card
router.get("/:id", async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: "Card not found" });
    }
    res.json({ success: true, data: card });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/cards — Create a new card
router.post("/", async (req, res) => {
  try {
    const { deckId, front, back, hint } = req.body;
    if (!deckId || !front || !back) {
      return res
        .status(400)
        .json({ success: false, message: "deckId, front, and back are required" });
    }

    // Verify deck exists
    const deck = await Deck.findById(deckId);
    if (!deck) {
      return res.status(404).json({ success: false, message: "Deck not found" });
    }

    const card = await Card.create({ deckId, front, back, hint: hint || "" });

    // Update deck card count
    await Deck.findByIdAndUpdate(deckId, { $inc: { cards: 1 } });

    res.status(201).json({ success: true, data: card });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/cards/:id — Update a card (including ease/interval for SM-2)
router.put("/:id", async (req, res) => {
  try {
    const { front, back, hint, ease, interval, repetitions, dueDate } = req.body;
    const updateFields = {};

    if (front !== undefined) updateFields.front = front;
    if (back !== undefined) updateFields.back = back;
    if (hint !== undefined) updateFields.hint = hint;
    if (ease !== undefined) updateFields.ease = ease;
    if (interval !== undefined) updateFields.interval = interval;
    if (repetitions !== undefined) updateFields.repetitions = repetitions;
    if (dueDate !== undefined) updateFields.dueDate = dueDate;

    const card = await Card.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });
    if (!card) {
      return res.status(404).json({ success: false, message: "Card not found" });
    }
    res.json({ success: true, data: card });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/cards/:id — Delete a card
router.delete("/:id", async (req, res) => {
  try {
    const card = await Card.findByIdAndDelete(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: "Card not found" });
    }
    // Decrement deck card count
    await Deck.findByIdAndUpdate(card.deckId, { $inc: { cards: -1 } });
    res.json({ success: true, message: "Card deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
