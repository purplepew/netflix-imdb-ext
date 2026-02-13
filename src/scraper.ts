export interface ShowInfo {
  showName: string;
  season: string;
}

export function getShowInfo(): ShowInfo | null {
  let showName = "";
  let season = "1"; // Default

  // --- 1. GET SHOW TITLE ---
  
  // Strategy A: YOUR NEW FINDING (The Story Art)
  // We look for the image inside the storyArt container.
  // This seems to be the most reliable source for the official title.
  const storyArtLogo = document.querySelector('.storyArt img');
  if (storyArtLogo) {
      showName = (storyArtLogo as HTMLImageElement).alt;
  }


  // Strategy B: Fallback to "Preview Modal" Logo if A fails
  if (!showName) {
    const modalLogo = document.querySelector('.previewModal--player-titleTreatment-logo img');
    if (modalLogo) {
        showName = (modalLogo as HTMLImageElement).alt; 
    }
  }

  // Strategy C: Fallback to "Jawbone" Logo
  if (!showName) {
      const jawboneLogo = document.querySelector('.jawBone .logo img');
      if (jawboneLogo) {
          showName = (jawboneLogo as HTMLImageElement).alt;
      }
  }

  // --- 2. GET SEASON ---
  const seasonEl = document.querySelector(".episodeSelector-dropdown button.dropdown-toggle");
  if (seasonEl) {
    const text = (seasonEl as HTMLElement).innerText || "";
    const match = text.match(/(\d+)/);
    if (match) season = match[0];
  }

  // --- VALIDATION ---
  if (!showName) {
    console.warn("Netflix IMDb Rater: Could not find Show Name in logo alt text.");
    return null;
  }

  return { showName, season };
}