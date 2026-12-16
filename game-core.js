(function (root) {
  "use strict";

  const STORAGE_KEY = "obelisk-bolometer-progress-v1";
  const SETTINGS_KEY = "obelisk-bolometer-settings-v1";

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved === "object") {
        return {
          highestUnlocked: Math.max(1, Math.min(5, Number(saved.highestUnlocked) || 1)),
          completed: Array.isArray(saved.completed) ? saved.completed.filter((n) => n >= 1 && n <= 5) : []
        };
      }
    } catch (_) {}
    return { highestUnlocked: 1, completed: [] };
  }

  function saveProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  function completeLevel(progress, levelNumber) {
    if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > 5) return;
    if (!progress.completed.includes(levelNumber)) progress.completed.push(levelNumber);
    progress.highestUnlocked = Math.max(progress.highestUnlocked, Math.min(5, levelNumber + 1));
    saveProgress(progress);
  }

  function loadSettings() {
    try {
      return Object.assign({ sound: true, music: true }, JSON.parse(localStorage.getItem(SETTINGS_KEY)));
    } catch (_) {
      return { sound: true, music: true };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  const BolometerCore = {
    STORAGE_KEY,
    loadProgress,
    saveProgress,
    completeLevel,
    loadSettings,
    saveSettings
  };

  root.BolometerCore = BolometerCore;
  if (typeof module !== "undefined") module.exports = BolometerCore;
})(typeof window !== "undefined" ? window : globalThis);
