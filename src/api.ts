
const API_KEY = "6bc93d3";
const BASE_URL = "https://www.omdbapi.com/";

export interface RatingResult {
  rating: string;
  votes: string;
}

// Updated to accept Episode Title as the primary search term
export async function fetchEpisodeRating(showName: string, season: string, episodeNum: string): Promise<RatingResult | null> {
  try {
    // Strategy: Search by Show Name + Season + Episode Number
    // This ignores the localized episode title completely.
    const url = `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(showName)}&Season=${season}&Episode=${episodeNum}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === "True") {
      return {
        rating: `${data.imdbRating}/10`,
        votes: data.imdbVotes
      };
    } else {
      console.warn(`OMDb Error for ${showName} S${season}E${episodeNum}:`, data.Error);
      return null;
    }
  } catch (err) {
    console.error("Network Error:", err);
    return null;
  }
}