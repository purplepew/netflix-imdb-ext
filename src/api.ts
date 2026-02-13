// src/api.ts

const API_KEY = "6e18e2aee9e3e7a60df7f712e58d186a"; // <--- PASTE YOUR NEW KEY HERE
const BASE_URL = "https://api.themoviedb.org/3";

export interface RatingResult {
  rating: string;
  votes: string;
}

// Cache to store show IDs so we don't search for "Stranger Things" 10 times
const showIdCache: Record<string, number> = {};

// Cache to store season data so we don't fetch Season 1 for every single episode button
const seasonCache: Record<string, any> = {};

async function getShowId(showName: string): Promise<number | null> {
  if (showIdCache[showName]) return showIdCache[showName];

  try {
    const searchUrl = `${BASE_URL}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(showName)}`;
    const response = await fetch(searchUrl);
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      // Take the first result (usually the most popular/correct one)
      const showId = data.results[0].id;
      showIdCache[showName] = showId;
      return showId;
    }
    return null;
  } catch (error) {
    console.error("TMDB Search Error:", error);
    return null;
  }
}

export async function fetchEpisodeRating(showName: string, season: string, episodeNum: string): Promise<RatingResult | null> {
  try {
    // 1. Get the Show ID (Search)
    const showId = await getShowId(showName);
    if (!showId) {
        console.warn(`Show not found: ${showName}`);
        return null;
    }

    // 2. Check Cache for this Season
    const cacheKey = `${showId}_S${season}`;
    let seasonData = seasonCache[cacheKey];

    // 3. If not in cache, fetch the WHOLE season
    if (!seasonData) {
      const seasonUrl = `${BASE_URL}/tv/${showId}/season/${season}?api_key=${API_KEY}`;
      const response = await fetch(seasonUrl);
      seasonData = await response.json();
      
      // Save to cache so next button click is instant
      seasonCache[cacheKey] = seasonData;
    }

    // 4. Find the specific episode in the list
    if (seasonData.episodes) {
      const episode = seasonData.episodes.find((ep: any) => ep.episode_number === parseInt(episodeNum));
      
      if (episode) {
        // TMDB uses a 1-10 scale similar to IMDb
        return {
          rating: episode.vote_average ? episode.vote_average.toFixed(1) + "/10" : "N/A",
          votes: episode.vote_count ? `${episode.vote_count} votes` : "0"
        };
      }
    }
    
    return null;

  } catch (err) {
    console.error("TMDB Network Error:", err);
    return null;
  }
}