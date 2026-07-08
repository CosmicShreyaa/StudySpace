import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Deck from "./models/Deck.js";
import Card from "./models/Card.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/studyspace";

const sampleDecks = [
  { title: "Advanced Spanish Vocabulary", tag: "Languages", cards: 248, due: 42, mastery: 78, hue: "from-fuchsia-500 to-purple-600" },
  { title: "Organic Chemistry Reactions", tag: "Science", cards: 156, due: 18, mastery: 62, hue: "from-cyan-500 to-blue-600" },
  { title: "World Capitals & Flags", tag: "Geography", cards: 195, due: 7, mastery: 91, hue: "from-amber-400 to-orange-600" },
  { title: "React Hooks Deep Dive", tag: "Programming", cards: 74, due: 23, mastery: 54, hue: "from-emerald-400 to-teal-600" },
  { title: "GRE Vocabulary Builder", tag: "Test Prep", cards: 512, due: 65, mastery: 44, hue: "from-rose-400 to-pink-600" },
  { title: "Music Theory Fundamentals", tag: "Arts", cards: 88, due: 0, mastery: 100, hue: "from-indigo-400 to-violet-600" },
  { title: "Latin Roots & Prefixes", tag: "Languages", cards: 320, due: 0, mastery: 0, hue: "from-teal-400 to-emerald-600" },
  { title: "Human Anatomy Atlas", tag: "Science", cards: 410, due: 0, mastery: 0, hue: "from-red-400 to-rose-600" },
  { title: "Art History — Modernism", tag: "Arts", cards: 132, due: 0, mastery: 0, hue: "from-orange-400 to-amber-600" },
];

const sampleCards = [
  // Spanish deck cards
  { front: "Aprender", back: "To learn", hint: "Regular -er verb" },
  { front: "Hablar", back: "To speak", hint: "Regular -ar verb" },
  { front: "Comer", back: "To eat", hint: "Regular -er verb" },
  { front: "Vivir", back: "To live", hint: "Regular -ir verb" },
  { front: "Tener", back: "To have", hint: "Irregular verb" },
  { front: "Ser", back: "To be (permanent)", hint: "Irregular verb" },
  { front: "Estar", back: "To be (temporary)", hint: "Irregular verb" },
  { front: "Ir", back: "To go", hint: "Irregular verb" },
  // Chemistry cards
  { front: "Alkene", back: "A hydrocarbon with carbon–carbon double bond", hint: "C=C" },
  { front: "Alkane", back: "A hydrocarbon with only single bonds", hint: "C-C" },
  { front: "Electrophile", back: "An electron-deficient species that accepts electrons", hint: "Loves electrons" },
  { front: "Nucleophile", back: "An electron-rich species that donates electrons", hint: "Nucleus-loving" },
  // Geography
  { front: "Reykjavík", back: "Capital of Iceland", hint: "Northernmost capital" },
  { front: "Canberra", back: "Capital of Australia", hint: "Not Sydney" },
  { front: "Lima", back: "Capital of Peru", hint: "South America" },
  // React
  { front: "useEffect", back: "Runs side effects after render in React", hint: "React hook" },
  { front: "useState", back: "Manages state in functional components", hint: "React hook" },
  // GRE
  { front: "Ephemeral", back: "Lasting for a very short time", hint: "Adj., from Greek" },
  { front: "Ubiquitous", back: "Present, appearing, or found everywhere", hint: "Adj." },
  { front: "Pragmatic", back: "Dealing with things sensibly and realistically", hint: "Adj." },
  // Music
  { front: "C Major", back: "No sharps or flats", hint: "Key signature" },
  { front: "Quarter Note", back: "One beat in 4/4 time", hint: "Rhythm" },
  // Latin
  { front: "Bene", back: "Well / good", hint: "Prefix" },
  { front: "Mal", back: "Bad", hint: "Prefix" },
  { front: "Aqua", back: "Water", hint: "Root" },
  // Anatomy
  { front: "Mitochondria", back: "The powerhouse of the cell", hint: "Cell biology" },
  { front: "Nucleus", back: "Contains the cell's genetic material", hint: "Cell biology" },
  { front: "Ribosome", back: "Site of protein synthesis", hint: "Cell biology" },
  // Art History
  { front: "Impressionism", back: "Late 19th-century art movement focused on light and color", hint: "Monet, Renoir" },
  { front: "Cubism", back: "Early 20th-century avant-garde art movement", hint: "Picasso, Braque" },
];

async function seed() {
  try {
    // Also handle the case where MONGO_URI might not be set in .env yet
    if (!process.env.MONGO_URI) {
      process.env.MONGO_URI = MONGO_URI;
    }
    await connectDB();

    // Clear existing data
    await Deck.deleteMany({});
    await Card.deleteMany({});
    console.log("🧹 Cleared existing data");

    // Insert decks
    const decks = await Deck.insertMany(sampleDecks);
    console.log(`📚 Created ${decks.length} decks`);

    // Insert cards — distribute across decks
    let cardIndex = 0;
    const deckCardCounts = [8, 4, 3, 2, 4, 2, 3, 3, 2]; // cards per deck matching sampleCards length (31 total)

    for (let d = 0; d < decks.length; d++) {
      const count = deckCardCounts[d];
      const deckCards = sampleCards.slice(cardIndex, cardIndex + count).map((c) => ({
        deckId: decks[d]._id,
        ...c,
      }));
      await Card.insertMany(deckCards);
      cardIndex += count;
    }

    console.log(`🃏 Created ${cardIndex} cards`);
    console.log("");
    console.log("✅ Seed complete! Your database is ready.");
    console.log(`   Decks: ${decks.length}`);
    console.log(`   Cards: ${cardIndex}`);
  } catch (error) {
    console.error("❌ Seed failed:", error.message);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Disconnected from MongoDB");
    process.exit(0);
  }
}

seed();
