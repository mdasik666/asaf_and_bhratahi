const soundHost = document.querySelector("#sound");
const musicButton = document.createElement("button");
// Keep the same audio element for every track so the opening tap authorizes playback.
const audio = new Audio();
audio.preload = "auto";
const positions = new Map();
let track = "",
  wanted = false,
  inEvents = false,
  attempt = 0;
function musicState() {
  musicButton.className = active.musicButton;
  musicButton.textContent = wanted
    ? "Ⅱ"
    : active.musicButton === "Label"
      ? "♫ Music"
      : "♫";
  musicButton.setAttribute("aria-label", wanted ? "Pause music" : "Play music");
}
function setPlayback(on) {
  const id = ++attempt;
  wanted = Boolean(track && on);
  musicState();
  if (!wanted || document.visibilityState !== "visible") {
    audio.pause();
    return;
  }
  audio.play().catch(() => {
    if (id !== attempt) return;
    wanted = false;
    musicState();
  });
}
musicButton.onclick = () => setPlayback(!wanted);
audio.onended = () => {
  positions.delete(track);
  setPlayback(false);
};
function syncPagePlayback() {
  if (document.visibilityState !== "visible") {
    ++attempt;
    audio.pause();
    return;
  }
  if (wanted && track) setPlayback(true);
}
document.addEventListener("visibilitychange", syncPagePlayback);
addEventListener("pagehide", () => {
  ++attempt;
  audio.pause();
});
addEventListener("pageshow", syncPagePlayback);
function festivitiesVisible() {
  const rect =
    opened && document.getElementById("events")?.getBoundingClientRect();
  return (
    !!rect && rect.top < innerHeight * 0.65 && rect.bottom > innerHeight * 0.35
  );
}
function sound(d) {
  inEvents = festivitiesVisible();
  const next = d.music ? (inEvents && asset(d.eventMp3)) || asset(d.mp3) : "";
  audio.loop = !!d.loop;
  try {
    audio.volume = d.volume / 100;
  } catch {
    /* iOS uses the device volume. */
  }
  if (next !== track) {
    ++attempt;
    if (track && !audio.ended) positions.set(track, audio.currentTime);
    audio.pause();
    track = next;
    if (!track) {
      wanted = false;
      positions.clear();
      audio.removeAttribute("src");
      audio.load();
      soundHost.replaceChildren();
      return;
    }
    if (!musicButton.isConnected) soundHost.replaceChildren(musicButton);
    audio.src = track;
    const resume = positions.get(track);
    if (resume) audio.currentTime = resume;
    if (wanted) setPlayback(true);
  }
  musicState();
}
function beginMusic() {
  sound(active);
  if (track && !wanted) setPlayback(true);
}
function syncSectionMusic() {
  if (active?.music && opened && inEvents !== festivitiesVisible())
    sound(active);
}
addEventListener("scroll", syncSectionMusic, { passive: true });
addEventListener("resize", syncSectionMusic);
