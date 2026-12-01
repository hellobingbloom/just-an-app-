export interface PersonalizationTitle {
  id: number;
  type: "movie" | "tv";
  title: string;
}

export interface PersonalizationHistory {
  searches: string[];
  watched: PersonalizationTitle[];
}

const STORAGE_KEY = "bb:personalization:v1";
const MAX_SEARCHES = 8;
const MAX_WATCHED = 12;
const CONTINUE_STORAGE_KEY = "bb-continue-watching";

const emptyHistory = (): PersonalizationHistory => ({ searches: [], watched: [] });

function readLegacyWatchHistory(): PersonalizationTitle[] {
  try {
    const raw = localStorage.getItem(CONTINUE_STORAGE_KEY);
    const items = raw ? JSON.parse(raw) as Array<PersonalizationTitle & { progress?: number; season?: number; episode?: number }> : [];
    return items
      .filter((item) => {
        if (typeof item?.id !== "number" || (item.type !== "movie" && item.type !== "tv") || typeof item.title !== "string") return false;
        const demoMovie = item.id === 157336 && item.type === "movie" && item.title === "Interstellar" && item.progress === 35;
        const demoShow = item.id === 1399 && item.type === "tv" && item.title === "Game of Thrones" && item.season === 1 && item.episode === 3 && item.progress === 60;
        return !demoMovie && !demoShow;
      })
      .slice(0, MAX_WATCHED)
      .map(({ id, type, title }) => ({ id, type, title }));
  } catch {
    return [];
  }
}

export function readPersonalizationHistory(): PersonalizationHistory {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { searches: [], watched: readLegacyWatchHistory() };
    const value = JSON.parse(raw) as Partial<PersonalizationHistory>;
    return {
      searches: Array.isArray(value.searches) ? value.searches.filter((item): item is string => typeof item === "string") : [],
      watched: Array.isArray(value.watched)
        ? value.watched.filter((item): item is PersonalizationTitle =>
            typeof item?.id === "number" && (item.type === "movie" || item.type === "tv") && typeof item.title === "string",
          )
        : [],
    };
  } catch {
    return emptyHistory();
  }
}

function saveHistory(history: PersonalizationHistory) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Personalization is optional when storage is unavailable.
  }
}

export function recordPersonalizedSearch(query: string) {
  const normalized = query.trim().replace(/\s+/g, " ");
  if (!normalized) return;
  const history = readPersonalizationHistory();
  history.searches = [normalized, ...history.searches.filter((item) => item.toLowerCase() !== normalized.toLowerCase())].slice(0, MAX_SEARCHES);
  saveHistory(history);
}

export function recordPersonalizedWatch(title: PersonalizationTitle) {
  const history = readPersonalizationHistory();
  history.watched = [title, ...history.watched.filter((item) => item.type !== title.type || item.id !== title.id)].slice(0, MAX_WATCHED);
  saveHistory(history);
}