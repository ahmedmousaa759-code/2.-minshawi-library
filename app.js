
const tracks = window.MINshawiTracks || [];

const grid = document.getElementById("trackGrid");
const audio = document.getElementById("audio");
const search = document.getElementById("search");
const typeFilter = document.getElementById("recitationType");
const favoriteBtn = document.getElementById("favoriteBtn");

let current = null;
let favorites = new Set();

try {
  favorites = new Set(
    JSON.parse(localStorage.getItem("minshawi-favorites") || "[]")
  );
} catch (error) {
  favorites = new Set();
}

function normalizeArabic(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .trim();
}

function render() {
  const q = normalizeArabic(search.value);

  const filtered = tracks.filter(track =>
    normalizeArabic(track.title).includes(q)
  );

  document.getElementById("trackCount").textContent =
    `${filtered.length} سورة`;

  grid.innerHTML = "";

  if (!filtered.length) {
    grid.innerHTML = '<div class="empty">لا توجد نتائج مطابقة.</div>';
    return;
  }

  filtered.forEach(track => {
    const button = document.createElement("button");
    button.className = "track";

    const number = document.createElement("span");
    number.className = "number";
    number.textContent = track.id;

    const info = document.createElement("span");

    const title = document.createElement("b");
    title.textContent = track.title;

    const subtitle = document.createElement("small");
    subtitle.textContent = "اضغط للاستماع • المصحف المرتل";

    info.append(title, subtitle);
    button.append(number, info);

    button.addEventListener("click", () => play(track));

    grid.append(button);
  });
}

async function play(track) {
  if (!track.url) {
    alert("رابط الصوت غير متوفر لهذه السورة.");
    return;
  }

  current = track;

  document.getElementById("nowTitle").textContent = track.title;
  document.getElementById("nowSubtitle").textContent =
    "الشيخ محمد صديق المنشاوي • المصحف المرتل";

  updateFavorite();

  audio.pause();
  audio.src = track.url;
  audio.load();

  try {
    await audio.play();
  } catch (error) {
    document.getElementById("nowSubtitle").textContent =
      "تعذر التشغيل. تأكد من اتصال الإنترنت وحاول مرة أخرى.";
  }
}

function updateFavorite() {
  if (!favoriteBtn) return;

  favoriteBtn.textContent =
    current && favorites.has(current.id) ? "♥" : "♡";
}

if (favoriteBtn) {
  favoriteBtn.addEventListener("click", () => {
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
}

search.addEventListener("input", render);

typeFilter.addEventListener("change", render);

audio.addEventListener("error", () => {
  if (current) {
    document.getElementById("nowSubtitle").textContent =
      "تعذر تحميل الصوت. حاول مرة أخرى.";
  }
});

render();

let installPrompt;
const installBtn = document.getElementById("installBtn");

if (installBtn) {
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    installBtn.hidden = false;
  });

  installBtn.addEventListener("click", async () => {
    if (!installPrompt) return;

    installPrompt.prompt();
    await installPrompt.userChoice;

    installPrompt = null;
    installBtn.hidden = true;
  });
}

if ("serviceWorker" in navigator &&
    location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(console.error);
  });
}
