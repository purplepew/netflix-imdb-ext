import { fetchEpisodeRating } from './api';
import './style.css';
import { getShowInfo } from './scraper';

// Based on your screenshot
const EPISODE_TITLE_SELECTOR = ".titleCard-title_text"; 
const EPISODE_INDEX_SELECTOR = ".titleCard-title_index";
const EPISODE_ROW_SELECTOR   = ".titleCardList--container"; // The main container for the row

function createButton(episodeNum: string): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.innerText = "View Rating";
  btn.className = "imdb-rating-btn";
  btn.dataset.injected = "true";

  btn.onclick = async (e) => {
    e.stopPropagation(); 
    e.preventDefault();

    // 1. Get Context
    const info = getShowInfo();
    if (!info) {
        btn.innerText = "Err: Open Details";
        return;
    }

    btn.innerText = "Loading...";
    console.log(`Fetching: ${info.showName} S${info.season} E${episodeNum}`);

    // 2. Fetch
    const result = await fetchEpisodeRating(info.showName, info.season, episodeNum);

    if (result) {
      // Example: "IMDb: 8.5/10" or "TMDB: 7.2/10"
      btn.innerText = `${result.source}: ${result.rating}`;
      btn.title = `${result.votes} votes`;
      
      // Optional: Color code them? 
      // Yellow for IMDb, Green for TMDB
      if (result.source === "IMDb") {
          btn.style.backgroundColor = "#f5c518"; // Yellow
          btn.style.color = "#000000";
      } else {
          btn.style.backgroundColor = "#01b4e4"; // TMDB Blue
          btn.style.color = "#ffffff";
      }
    } else {
      btn.innerText = "N/A";
      btn.style.backgroundColor = "#ccc";
    }
  };

  return btn;
}

function scanAndInject() {
  const titleElements = document.querySelectorAll(EPISODE_TITLE_SELECTOR);

  titleElements.forEach((titleEl, loopIndex) => {
    if (titleEl.parentElement?.querySelector(".imdb-rating-btn")) return;

    // --- GET EPISODE NUMBER ---
    let episodeNum = (loopIndex + 1).toString(); 
    const rowContainer = titleEl.closest(EPISODE_ROW_SELECTOR);
    if (rowContainer) {
        const indexEl = rowContainer.querySelector(EPISODE_INDEX_SELECTOR);
        if (indexEl) episodeNum = (indexEl as HTMLElement).innerText.trim();
    }
    // --------------------------

    const button = createButton(episodeNum);
    titleEl.parentElement?.appendChild(button); 
  });
}

// --- OBSERVER ---
const observer = new MutationObserver(() => {
  scanAndInject();
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

//