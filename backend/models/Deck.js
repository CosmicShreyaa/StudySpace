import mongoose from "mongoose";

const deckSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Deck title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    tag: {
      type: String,
      required: true,
      enum: ["Languages", "Science", "Geography", "Programming", "Test Prep", "Arts"],
    },
    cards: {
      type: Number,
      default: 0,
    },
    due: {
      type: Number,
      default: 0,
    },
    mastery: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    hue: {
      type: String,
      default: "from-fuchsia-500 to-purple-600",
    },
    mine: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual to populate cards count
deckSchema.virtual("cardCount", {
  ref: "Card",
  localField: "_id",
  foreignField: "deckId",
  count: true,
});

export default mongoose.model("Deck", deckSchema);
