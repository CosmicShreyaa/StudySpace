/**
 * StudySpace API client
 *
 * All API calls go through this module. In development the Vite proxy
 * forwards /api/* to the backend. In production the Express server
 * serves both the API and the built frontend from the same origin.
 */

const BASE_URL = ""; // same-origin — handled by Vite proxy in dev

// ── Helpers ───────────────────────────────────────────────────────────

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.message || `API error: ${res.status}`);
  }

  return json.data as T;
}

// ── Deck types ────────────────────────────────────────────────────────

export interface Deck {
  _id: string;
  title: string;
  tag: string;
  cards: number;
  due: number;
  mastery: number;
  hue: string;
  mine: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Card {
  _id: string;
  deckId: string;
  front: string;
  back: string;
  hint: string;
  ease: number;
  interval: number;
  repetitions: number;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  totalDecks: number;
  totalCards: number;
  totalDue: number;
  avgMastery: number;
  streak: number;
  retention: number;
  longestStreak: number;
  todayMinutes: number;
  newCards: number;
  learningCards: number;
  dueReviews: number;
}

export interface ActivityData {
  activity: number[];
  days: string[];
}

// ── Decks API ─────────────────────────────────────────────────────────

export const decksApi = {
  list(params?: { tag?: string; mine?: boolean; search?: string }) {
    const query = new URLSearchParams();
    if (params?.tag && params.tag !== "All") query.set("tag", params.tag);
    if (params?.mine !== undefined) query.set("mine", String(params.mine));
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return request<Deck[]>(`/api/decks${qs ? `?${qs}` : ""}`);
  },

  get(id: string) {
    return request<Deck>(`/api/decks/${id}`);
  },

  create(data: { title: string; tag: string; hue?: string }) {
    return request<Deck>("/api/decks", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id: string, data: Partial<Deck>) {
    return request<Deck>(`/api/decks/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id: string) {
    return request<{ message: string }>(`/api/decks/${id}`, {
      method: "DELETE",
    });
  },
};

// ── Cards API ─────────────────────────────────────────────────────────

export const cardsApi = {
  list(deckId?: string, dueOnly?: boolean) {
    const query = new URLSearchParams();
    if (deckId) query.set("deckId", deckId);
    if (dueOnly) query.set("due", "true");
    const qs = query.toString();
    return request<Card[]>(`/api/cards${qs ? `?${qs}` : ""}`);
  },

  get(id: string) {
    return request<Card>(`/api/cards/${id}`);
  },

  create(data: { deckId: string; front: string; back: string; hint?: string }) {
    return request<Card>("/api/cards", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id: string, data: Partial<Card>) {
    return request<Card>(`/api/cards/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id: string) {
    return request<{ message: string }>(`/api/cards/${id}`, {
      method: "DELETE",
    });
  },
};

// ── Stats API ─────────────────────────────────────────────────────────

export const statsApi = {
  get() {
    return request<Stats>("/api/stats");
  },
  activity() {
    return request<ActivityData>("/api/stats/activity");
  },
};
