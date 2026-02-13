// --- CONFIGURATION ---
const OMDB_API_KEY = "6bc93d3";
const TMDB_API_KEY = "6e18e2aee9e3e7a60df7f712e58d186a";

const OMDB_BASE_URL = "https://www.omdbapi.com/";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export interface RatingResult {
  source: "IMDb" | "TMDB";
  rating: string;
  votes: string;
}

// --- TMDB CACHING (To save speed/quota on fallback) ---
const tmdbShowIdCache: Record<string, number> = {};
const tmdbSeasonCache: Record<string, any> = {};

/**
 * STRATEGY 1: Fetch from OMDb (The Gold Standard)
 */
async function fetchFromOMDb(showName: string, season: string, episodeNum: string): Promise<RatingResult | null> {
  try {
    const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&t=${encodeURIComponent(showName)}&Season=${season}&Episode=${episodeNum}`;
    const response = await fetch(url);
    const data = await response.json();

    // Valid response check: Must be "True" AND rating must NOT be "N/A"
    if (data.Response === "True" && data.imdbRating && data.imdbRating !== "N/A") {
      return {
        source: "IMDb",
        rating: `${data.imdbRating}/10`,
        votes: data.imdbVotes
      };
    }
    return null; // Triggers fallback
  } catch (err) {
    console.warn("OMDb fetch failed:", err);
    return null;
  }
}

/**
 * STRATEGY 2: Fetch from TMDB (The Backup)
 */
async function fetchFromTMDB(showName: string, season: string, episodeNum: string): Promise<RatingResult | null> {
  try {
    // 1. Get Show ID (Check cache first)
    let showId = tmdbShowIdCache[showName];
    if (!showId) {
      const searchUrl = `${TMDB_BASE_URL}/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(showName)}`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      
      if (!searchData.results?.length) return null;
      showId = searchData.results[0].id;
      tmdbShowIdCache[showName] = showId;
    }

    // 2. Get Season Data (Check cache first)
    // We cache the WHOLE season so subsequent clicks are instant
    const cacheKey = `${showId}_S${season}`;
    let seasonData = tmdbSeasonCache[cacheKey];

    if (!seasonData) {
      const seasonUrl = `${TMDB_BASE_URL}/tv/${showId}/season/${season}?api_key=${TMDB_API_KEY}`;
      const seasonRes = await fetch(seasonUrl);
      if (!seasonRes.ok) return null;
      seasonData = await seasonRes.json();
      tmdbSeasonCache[cacheKey] = seasonData;
    }

    // 3. Find the Episode
    const episode = seasonData.episodes.find((ep: any) => ep.episode_number === parseInt(episodeNum));

    if (episode && episode.vote_average > 0) {
      return {
        source: "TMDB",
        rating: `${episode.vote_average.toFixed(1)}/10`,
        votes: `${episode.vote_count} votes`
      };
    }
    return null;
  } catch (err) {
    console.warn("TMDB fetch failed:", err);
    return null;
  }
}

/**
 * MAIN ORCHESTRATOR
 */
export async function fetchEpisodeRating(showName: string, season: string, episodeNum: string): Promise<RatingResult | null> {
  // Step 1: Try OMDb
  const omdbResult = await fetchFromOMDb(showName, season, episodeNum);
  if (omdbResult) {
    return omdbResult;
  }

  console.log(`OMDb returned N/A for ${showName} S${season}E${episodeNum}. Falling back to TMDB...`);

  // Step 2: Fallback to TMDB
  const tmdbResult = await fetchFromTMDB(showName, season, episodeNum);
  if (tmdbResult) {
    return tmdbResult;
  }

  // Step 3: Give up
  return null;
}