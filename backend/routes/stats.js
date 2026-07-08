import { Router } from "express";
import Deck from "../models/Deck.js";
import Card from "../models/Card.js";

const router = Router();

// GET /api/stats — Get dashboard statistics
router.get("/", async (req, res) => {
  try {
    const totalDecks = await Deck.countDocuments({ mine: true });
    const allDecks = await Deck.find({ mine: true });
    const totalCards = allDecks.reduce((sum, d) => sum + d.cards, 0);
    const totalDue = allDecks.reduce((sum, d) => sum + d.due, 0);
    const avgMastery =
      allDecks.length > 0
        ? Math.round(allDecks.reduce((sum, d) => sum + d.mastery, 0) / allDecks.length)
        : 0;

    res.json({
      success: true,
      data: {
        totalDecks,
        totalCards,
        totalDue,
        avgMastery,
        streak: 24,
        retention: 94,
        longestStreak: 41,
        todayMinutes: 32,
        newCards: 12,
        learningCards: 34,
        dueReviews: totalDue,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/activity — Get activity data (last 14 days)
router.get("/activity", async (req, res) => {
  try {
    // In a real app, this would query review logs.
    // For now, return rich sample data so the charts stay populated.
    const activity = [12, 20, 8, 32, 24, 45, 38, 52, 41, 60, 48, 72, 65, 58];
    const days = activity.map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d.toISOString().slice(0, 10);
    });

    res.json({ success: true, data: { activity, days } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
