
const tracks = window.MINshawiTracks || [];

const grid = document.getElementById("trackGrid");
const audio = document.getElementById("audio");
const search = document.getElementById("search");
const typeFilter = document.getElementById("recitationType");
const favoriteBtn = document.getElementById("favoriteBtn");
const trackCount = document.getElementById("trackCount");
const nowTitle = document.getElementById("nowTitle");
const nowSubtitle = document.getElementById("nowSubtitle");
const installBtn = document.getElementById("installBtn");

let favorites = JSON.parse(localStorage.getItem("minshawiFavorites") || "[]");
let currentTrack = null;

function renderTracks() {
  if (!grid) return;

  const query = search?.value.trim().toLowerCase() || "";
  const type = typeFilter?.value || "all";

  const filtered = tracks.filter(track => {
    const matchesSearch = track.name.toLowerCase().includes(query);
    const matchesType = type === "all" || track.type === type;
    return matchesSearch && matchesType;
  });

  grid.innerHTML = "";

  filtered.forEach(track => {
    const card = document.createElement("button");
    card.className = "track-card";
    card.type = "button";

    card.innerHTML = `
      <span class="track-number">${track.id}</span>
      <span class="track-name">${track.name}</span>
      <span class="track-play">▶</span>
    `;

    card.addEventListener("click", () => playTrack(track));
    grid.appendChild(card);
  });

  if (trackCount) {
    trackCount.textContent = `${filtered.length} سورة`;
  }
}

function playTrack(track) {
  if (!track || !track.url) return;

  currentTrack = track;
  audio.src = track.url;
  audio.play().catch(() => {
    alert("تعذر تشغيل التلاوة. تأكد من اتصال الإنترنت.");
  });

  if (nowTitle) nowTitle.textContent = track.name;
  if (nowSubtitle) nowSubtitle.textContent = "الشيخ محمد صديق المنشاوي";
}

function toggleFavorite() {
  if (!currentTrack) return;

  const id = currentTrack.id;

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }

  localStorage.setItem("minshawiFavorites", JSON.stringify(favorites));

  if (favoriteBtn) {
    favoriteBtn.textContent = favorites.includes(id) ? "♥" : "♡";
  }
}

search?.addEventListener("input", renderTracks);
typeFilter?.addEventListener("change", renderTracks);
favoriteBtn?.addEventListener("click", toggleFavorite);

audio?.addEventListener("ended", () => {
  if (!currentTrack) return;

  const index = tracks.findIndex(track => track.id === currentTrack.id);
  if (index >= 0 && index < tracks.length - 1) {
    playTrack(tracks[index + 1]);
  }
});

let deferredPrompt;

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredPrompt = event;

  if (installBtn) installBtn.hidden = false;
});

installBtn?.addEventListener("click", async () => {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
});

renderTracks();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}
