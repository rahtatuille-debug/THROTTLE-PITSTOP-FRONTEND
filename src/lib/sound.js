// The visitor's sound choice, shared by every part of the site that can make a
// noise (the intro's engine, the hero video, the scroll engine). Sound is off
// until they turn it on; "on" is remembered in localStorage.

const STORAGE_KEY = "throttle-sound";
const CHANGE_EVENT = "throttle-sound-change";

export function getSoundSetting() {
  try {
    return localStorage.getItem(STORAGE_KEY); // "on", "off" or null (never chosen)
  } catch {
    return null;
  }
}

export function isSoundOn() {
  return getSoundSetting() === "on";
}

export function setSoundOn(on) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: on }));
}

export function onSoundChange(listener) {
  const handler = (event) => listener(event.detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}
