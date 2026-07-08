import mongoose from "mongoose";

const cardSchema = new mongoose.Schema(
  {
    deckId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Deck",
      required: [true, "Deck ID is required"],
      index: true,
    },
    front: {
      type: String,
      required: [true, "Front text is required"],
      trim: true,
      maxlength: [500, "Front text cannot exceed 500 characters"],
    },
    back: {
      type: String,
      required: [true, "Back text is required"],
      trim: true,
      maxlength: [1000, "Back text cannot exceed 1000 characters"],
    },
    hint: {
      type: String,
      trim: true,
      maxlength: [200, "Hint cannot exceed 200 characters"],
      default: "",
    },
    ease: {
      type: Number,
      default: 2.5,
      min: 1.3,
      max: 3.0,
    },
    interval: {
      type: Number,
      default: 0,
    },
    repetitions: {
      type: Number,
      default: 0,
    },
    dueDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fetching due cards
cardSchema.index({ deckId: 1, dueDate: 1 });

export default mongoose.model("Card", cardSchema);
