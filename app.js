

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

let favorites = new Set(
  JSON.parse(localStorage.getItem("minshawi-favorites") || "[]")
);
let current = null;

function render() {
  if (!grid) return;

  const query = search.value.trim().toLowerCase();
  const type = typeFilter.value;

  const filtered = tracks.filter(track =>
    track.title.toLowerCase().includes(query) &&
    (type === "all" || track.type === type)
  );

  grid.innerHTML = "";

  filtered.forEach(track => {
    const button = document.createElement("button");
    button.className = "track";
    button.type = "button";

    button.innerHTML = `
      <span class="number">${track.id}</span>
      <span>
        <b>${track.title}</b>
        <small>اضغط للاستماع • المصحف المرتل</small>
      </span>
    `;

    button.addEventListener("click", () => play(track));
    grid.appendChild(button);
  });

  if (trackCount) {
    trackCount.textContent = `${filtered.length} سورة`;
  }
}

function play(track) {
  if (!track || !track.url || !audio) return;

  current = track;
  audio.src = track.url;
  audio.load();

  nowTitle.textContent = track.title;
  nowSubtitle.textContent = "الشيخ محمد صديق المنشاوي";

  updateFavorite();

  audio.play().catch(error => {
    console.error(error);
    alert("تعذر تشغيل الصوت. تأكد من اتصال الإنترنت.");
  });
}

function updateFavorite() {
  if (!favoriteBtn) return;
  favoriteBtn.textContent =
    current && favorites.has(current.id) ? "♥" : "♡";
}

favoriteBtn?.addEventListener("click", () => {
  if (!current) return;

  if (favorites.has(current.id)) {
    favorites.delete(current.id);
  } else {
    favorites.add(current.id);
  }

  localStorage.setItem(
    "minshawi-favorites",
    JSON.stringify([...favorites])
  );

  updateFavorite();
});

search?.addEventListener("input", render);
typeFilter?.addEventListener("change", render);

audio?.addEventListener("ended", () => {
  if (!current) return;

  const index = tracks.findIndex(t => t.id === current.id);

  if (index >= 0 && index < tracks.length - 1) {
    play(tracks[index + 1]);
  }
});

let installPrompt = null;

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  if (installBtn) installBtn.hidden = false;
});

installBtn?.addEventListener("click", async () => {
  if (!installPrompt) return;

  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
});

render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(console.error);
  });
}
