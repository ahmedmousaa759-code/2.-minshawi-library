const tracks = window.MINshawiTracks || [];
const API = "https://way2quran.com/api/public/v1";
const RECITER = "muhammad-siddiq-al-minshawi";
const RIWAYAH = "hafs-an-asim";
const grid = document.getElementById("trackGrid");
const audio = document.getElementById("audio");
const search = document.getElementById("search");
const typeFilter = document.getElementById("recitationType");
const favorites = new Set(JSON.parse(localStorage.getItem("minshawi-favorites") || "[]"));
let current = null;
let playRequest = 0;

function styleName() {
  return typeFilter.value === "all" ? "murattal" : typeFilter.value;
}
function styleLabel(style) {
  return ({murattal:"المصحف المرتل", mujawwad:"المصحف المجود", muallam:"المصحف المعلم"})[style] || "تلاوة";
}
function render() {
  const q = search.value.trim();
  const filtered = tracks.filter(t => t.title.includes(q));
  document.getElementById("trackCount").textContent = `${filtered.length} سورة`;
  grid.innerHTML = "";
  if (!filtered.length) { grid.innerHTML = '<div class="empty">لا توجد نتائج مطابقة.</div>'; return; }
  filtered.forEach(track => {
    const button = document.createElement("button");
    button.className = "track";
    const num = document.createElement("span"); num.className = "number"; num.textContent = track.id;
    const info = document.createElement("span");
    const title = document.createElement("b"); title.textContent = track.title;
    const sub = document.createElement("small"); sub.textContent = `اضغط للاستماع • ${styleLabel(styleName())}`;
    info.append(title, sub); button.append(num, info);
    button.addEventListener("click", () => play(track));
    grid.append(button);
  });
}
async function getAudioUrl(track, style) {
  const response = await fetch(`${API}/audio/${RECITER}/${RIWAYAH}/${track.id}?style=${encodeURIComponent(style)}`);
  if (!response.ok) throw new Error(`تعذر الاتصال بمصدر الصوت (${response.status})`);
  const body = await response.json();
  if (body.status !== "success" || !body.data?.url) throw new Error(body.message || "التسجيل غير متاح لهذا الاختيار.");
  return body.data;
}
async function play(track) {
  const requestId = ++playRequest;
  const style = styleName();
  current = track;
  document.getElementById("nowTitle").textContent = track.title;
  document.getElementById("nowSubtitle").textContent = `جاري تجهيز ${styleLabel(style)}...`;
  document.getElementById("audioCredit").hidden = true;
  updateFavorite();
  try {
    const data = await getAudioUrl(track, style);
    if (requestId !== playRequest) return;
    audio.src = data.url;
    document.getElementById("nowSubtitle").textContent = `الشيخ محمد صديق المنشاوي • ${styleLabel(data.style || style)}`;
    const credit = document.getElementById("audioCredit");
    credit.href = data.credit.url;
    credit.textContent = data.credit.text;
    credit.hidden = false;
    await audio.play();
  } catch (error) {
    if (requestId !== playRequest) return;
    document.getElementById("nowSubtitle").textContent = "تعذر تشغيل التلاوة؛ جرّب مرة أخرى.";
    alert(`${error.message}\nتأكد من اتصال الإنترنت ثم جرّب مجددًا.`);
  }
}
function updateFavorite() {
  document.getElementById("favoriteBtn").textContent = current && favorites.has(current.id) ? "♥" : "♡";
}
document.getElementById("favoriteBtn").addEventListener("click", () => {
  if (!current) return;
  favorites.has(current.id) ? favorites.delete(current.id) : favorites.add(current.id);
  localStorage.setItem("minshawi-favorites", JSON.stringify([...favorites])); updateFavorite();
});
search.addEventListener("input", render);
typeFilter.addEventListener("change", render);
audio.addEventListener("error", () => {
  if (current) document.getElementById("nowSubtitle").textContent = "لم يتم تحميل الملف الصوتي. جرّب مرة أخرى.";
});
render();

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
