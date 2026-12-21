const tracks = window.MINshawiTracks || [];
const grid = document.getElementById("trackGrid");
const audio = document.getElementById("audio");
const search = document.getElementById("search");
const typeFilter = document.getElementById("recitationType");
const favorites = new Set(JSON.parse(localStorage.getItem("minshawi-favorites") || "[]"));
let current = null;

function render() {
  const q = search.value.trim();
  const type = typeFilter.value;
  const filtered = tracks.filter(t => t.title.includes(q) && (type === "all" || t.type === type));
  document.getElementById("trackCount").textContent = `${filtered.length} سورة`;
  grid.innerHTML = "";
  if (!filtered.length) { grid.innerHTML = '<div class="empty">لا توجد نتائج مطابقة.</div>'; return; }
  filtered.forEach((track, index) => {
    const button = document.createElement("button");
    button.className = "track";
    const num = document.createElement("span"); num.className = "number"; num.textContent = track.id;
    const info = document.createElement("span");
    const title = document.createElement("b"); title.textContent = track.title;
    const sub = document.createElement("small"); sub.textContent = track.url ? "اضغط للاستماع" : "التسجيل غير مضاف بعد";
    info.append(title, sub); button.append(num, info);
    button.addEventListener("click", () => play(track));
    grid.append(button);
  });
}
function play(track) {
  if (!track.url) { alert("لم تتم إضافة رابط صوتي لهذه السورة بعد. أضف رابط تسجيل مرخّص في ملف tracks.js."); return; }
  current = track; audio.src = track.url; audio.play().catch(() => {});
  document.getElementById("nowTitle").textContent = track.title;
  document.getElementById("nowSubtitle").textContent = "الشيخ محمد صديق المنشاوي";
  updateFavorite();
}
function updateFavorite() {
  document.getElementById("favoriteBtn").textContent = current && favorites.has(current.id) ? "♥" : "♡";
}
document.getElementById("favoriteBtn").addEventListener("click", () => {
  if (!current) return;
  favorites.has(current.id) ? favorites.delete(current.id) : favorites.add(current.id);
  localStorage.setItem("minshawi-favorites", JSON.stringify([...favorites])); updateFavorite();
});
search.addEventListener("input", render); typeFilter.addEventListener("change", render); render();

let installPrompt;
const installBtn = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; installBtn.hidden = false; });
installBtn.addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; installBtn.hidden = true;
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(console.error));
}
