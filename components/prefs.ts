/* ------------------------------------------------------------- preferensi
   Satu tempat untuk dua pilihan yang harus bertahan antar-halaman: bahasa
   dan tema. Nilainya dibaca lewat useSyncExternalStore, jadi storage tidak
   pernah disalin ke state dan tidak ada render ganda saat hidrasi. Setiap
   nilai disaring dulu, sehingga entri yang diubah orang lain (atau sisa versi
   lama) tidak bisa menyusup ke halaman. */

export type Lang = "id" | "en";
export type Theme = "light" | "dark";

export const STORE = { lang: "portfolio.lang", theme: "portfolio.theme" } as const;

const PREF_EVENT = "portfolio:prefs";

export function readLang(): Lang {
  try {
    return window.localStorage.getItem(STORE.lang) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

export function readTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORE.theme);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* storage bisa diblokir; lanjut ke preferensi sistem */
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function subscribePrefs(callback: () => void) {
  window.addEventListener(PREF_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(PREF_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function writePref(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage bisa diblokir; switch tetap jalan untuk kunjungan ini */
  }

  window.dispatchEvent(new Event(PREF_EVENT));
}
