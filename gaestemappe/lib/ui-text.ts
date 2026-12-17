// Feste Beschriftungen der Gästeansicht. Die Inhalte der Gastgeber werden
// automatisch übersetzt; diese Texte hier sind fest hinterlegt.

import type { Lang, TipCategory } from "./guide";

export type UiText = {
  welcome: string;
  hosts: string;
  call: string;
  wifi: string;
  network: string;
  password: string;
  copy: string;
  copied: string;
  rules: string;
  trash: string;
  binsWhere: string;
  tips: string;
  checkout: string;
  checkoutBy: (time: string) => string;
  progress: (done: number, total: number) => string;
  allDone: string;
  nav: { home: string; wifi: string; rules: string; trash: string; tips: string; checkout: string };
  categories: Record<TipCategory, string>;
  language: string;
  empty: string;
};

export const UI: Record<Lang, UiText> = {
  de: {
    welcome: "Willkommen in",
    hosts: "Eure Gastgeber",
    call: "Anrufen",
    wifi: "WLAN",
    network: "Netzwerk",
    password: "Passwort",
    copy: "Passwort kopieren",
    copied: "Kopiert ✓",
    rules: "Hausregeln",
    trash: "Müll & Recycling",
    binsWhere: "Hier stehen die Tonnen",
    tips: "Unsere Tipps",
    checkout: "Abreise",
    checkoutBy: (t) => `bis ${t} Uhr`,
    progress: (d, n) => `${d} von ${n} erledigt`,
    allDone: "Alles erledigt. Danke und gute Heimreise!",
    nav: { home: "Start", wifi: "WLAN", rules: "Regeln", trash: "Müll", tips: "Tipps", checkout: "Abreise" },
    categories: { food: "Essen", beach: "Strand", shopping: "Einkauf", rain: "Bei Regen", activity: "Ausflüge", other: "Sonstiges" },
    language: "Sprache",
    empty: "Hier ist noch nichts eingetragen.",
  },
  en: {
    welcome: "Welcome to",
    hosts: "Your hosts",
    call: "Call",
    wifi: "Wi-Fi",
    network: "Network",
    password: "Password",
    copy: "Copy password",
    copied: "Copied ✓",
    rules: "House rules",
    trash: "Rubbish & recycling",
    binsWhere: "Where the bins are",
    tips: "Our tips",
    checkout: "Check-out",
    checkoutBy: (t) => `by ${t}`,
    progress: (d, n) => `${d} of ${n} done`,
    allDone: "All done. Thank you and safe travels!",
    nav: { home: "Home", wifi: "Wi-Fi", rules: "Rules", trash: "Bins", tips: "Tips", checkout: "Leave" },
    categories: { food: "Food", beach: "Beach", shopping: "Shopping", rain: "Rainy day", activity: "Trips", other: "Other" },
    language: "Language",
    empty: "Nothing here yet.",
  },
  nl: {
    welcome: "Welkom in",
    hosts: "Jullie gastheren",
    call: "Bellen",
    wifi: "wifi",
    network: "Netwerk",
    password: "Wachtwoord",
    copy: "Wachtwoord kopiëren",
    copied: "Gekopieerd ✓",
    rules: "Huisregels",
    trash: "Afval & recycling",
    binsWhere: "Hier staan de containers",
    tips: "Onze tips",
    checkout: "Vertrek",
    checkoutBy: (t) => `vóór ${t} uur`,
    progress: (d, n) => `${d} van ${n} gedaan`,
    allDone: "Alles gedaan. Bedankt en goede reis!",
    nav: { home: "Start", wifi: "wifi", rules: "Regels", trash: "Afval", tips: "Tips", checkout: "Vertrek" },
    categories: { food: "Eten", beach: "Strand", shopping: "Winkels", rain: "Bij regen", activity: "Uitstapjes", other: "Overig" },
    language: "Taal",
    empty: "Hier staat nog niets.",
  },
  da: {
    welcome: "Velkommen til",
    hosts: "Jeres værter",
    call: "Ring",
    wifi: "Wi-fi",
    network: "Netværk",
    password: "Adgangskode",
    copy: "Kopiér adgangskode",
    copied: "Kopieret ✓",
    rules: "Husregler",
    trash: "Affald & genbrug",
    binsWhere: "Her står skraldespandene",
    tips: "Vores tips",
    checkout: "Afrejse",
    checkoutBy: (t) => `senest kl. ${t}`,
    progress: (d, n) => `${d} af ${n} klaret`,
    allDone: "Alt klaret. Tak og god tur hjem!",
    nav: { home: "Start", wifi: "Wi-fi", rules: "Regler", trash: "Affald", tips: "Tips", checkout: "Afrejse" },
    categories: { food: "Mad", beach: "Strand", shopping: "Indkøb", rain: "Ved regn", activity: "Udflugter", other: "Andet" },
    language: "Sprog",
    empty: "Her står endnu ikke noget.",
  },
  fr: {
    welcome: "Bienvenue à",
    hosts: "Vos hôtes",
    call: "Appeler",
    wifi: "Wi-Fi",
    network: "Réseau",
    password: "Mot de passe",
    copy: "Copier le mot de passe",
    copied: "Copié ✓",
    rules: "Règlement intérieur",
    trash: "Déchets & tri",
    binsWhere: "Où se trouvent les poubelles",
    tips: "Nos conseils",
    checkout: "Départ",
    checkoutBy: (t) => `avant ${t}`,
    progress: (d, n) => `${d} sur ${n} fait`,
    allDone: "Tout est fait. Merci et bon retour !",
    nav: { home: "Accueil", wifi: "Wi-Fi", rules: "Règles", trash: "Déchets", tips: "Conseils", checkout: "Départ" },
    categories: { food: "Manger", beach: "Plage", shopping: "Courses", rain: "S'il pleut", activity: "Sorties", other: "Autres" },
    language: "Langue",
    empty: "Rien pour l'instant.",
  },
  pl: {
    welcome: "Witamy w",
    hosts: "Wasi gospodarze",
    call: "Zadzwoń",
    wifi: "Wi-Fi",
    network: "Sieć",
    password: "Hasło",
    copy: "Kopiuj hasło",
    copied: "Skopiowano ✓",
    rules: "Regulamin",
    trash: "Śmieci i recykling",
    binsWhere: "Tu stoją pojemniki",
    tips: "Nasze wskazówki",
    checkout: "Wyjazd",
    checkoutBy: (t) => `do godz. ${t}`,
    progress: (d, n) => `${d} z ${n} zrobione`,
    allDone: "Wszystko zrobione. Dziękujemy i szczęśliwej podróży!",
    nav: { home: "Start", wifi: "Wi-Fi", rules: "Zasady", trash: "Śmieci", tips: "Wskazówki", checkout: "Wyjazd" },
    categories: { food: "Jedzenie", beach: "Plaża", shopping: "Zakupy", rain: "Gdy pada", activity: "Wycieczki", other: "Inne" },
    language: "Język",
    empty: "Jeszcze nic tu nie ma.",
  },
};

/** Wählt die Sprache: ?lang=, sonst die Sprache des Handys, sonst Deutsch. */
export function pickLang(available: Lang[], requested: string | undefined, acceptLanguage: string | null): Lang {
  if (requested && available.includes(requested as Lang)) return requested as Lang;
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { code: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((x) => x.code && !Number.isNaN(x.q))
    .sort((a, b) => b.q - a.q);
  for (const w of wanted) if (available.includes(w.code as Lang)) return w.code as Lang;
  return "de";
}
