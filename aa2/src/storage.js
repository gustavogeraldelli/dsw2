export const FAVORITES_KEY = 'bora-favoritos-v1';
export const PREFERENCES_KEY = 'bora-preferencias-v1';
export const THEME_KEY = 'bora-tema';

export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  }
  catch {
    return [];
  }
}

export function getPreferences() {
  const defaults = { distance: 5, categories: [] };
  try {
    return JSON.parse(localStorage.getItem(PREFERENCES_KEY)) || defaults;
  }
  catch {
    return defaults;
  }
}

export function getDarkMode() {
  try {
    return localStorage.getItem(THEME_KEY) === 'escuro';
  }
  catch {
    return false;
  }
}
