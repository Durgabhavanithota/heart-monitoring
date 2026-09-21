import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type Lang = "en" | "te" | "hi";

export const LANGUAGES: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "hi", label: "हिन्दी (Hindi)" },
];

type Dict = Record<string, [string, string, string]>;

// [English, Telugu, Hindi]
const DICT: Dict = {
  appName: ["Heart Monitor", "హార్ట్ మానిటర్", "हार्ट मॉनिटर"],
  home: ["Home", "హోమ్", "होम"],
  heart: ["Heart", "హార్ట్", "हार्ट"],
  contacts: ["Contacts", "కాంటాక్ట్స్", "संपर्क"],
  profile: ["Profile", "ప్రొఫైల్", "प्रोफ़ाइल"],
  settings: ["Settings", "సెట్టింగ్‌లు", "सेटिंग्स"],
  welcome: ["Welcome back", "మళ్ళీ స్వాగతం", "वापसी पर स्वागत है"],
  monitoringActive: ["Monitoring active", "పర్యవేక్షణ యాక్టివ్", "निगरानी सक्रिय"],
  heartRateAnalysis: ["Heart Rate Analysis", "హృదయ స్పందన విశ్లేషణ", "हृदय गति विश्लेषण"],
  enterBpm: ["Enter your heart rate (BPM)", "మీ హృదయ స్పందన (BPM) నమోదు చేయండి", "अपनी हृदय गति (BPM) दर्ज करें"],
  analyze: ["Analyze", "విశ్లేషించు", "विश्लेषण करें"],
  emergency: ["Emergency", "అత్యవసరం", "आपातकाल"],
  emergencyButton: ["Emergency - send alert now", "అత్యవసరం - ఇప్పుడే అలర్ట్ పంపండి", "आपातकाल - अभी अलर्ट भेजें"],
  emergencyContacts: ["Emergency Contacts", "అత్యవసర సంప్రదింపులు", "आपातकालीन संपर्क"],
  heartRateHistory: ["Heart Rate History", "హృదయ స్పందన చరిత్ర", "हृदय गति इतिहास"],
  viewLocation: ["View location", "లొకేషన్ చూడండి", "स्थान देखें"],
  addContact: ["Add contact", "కాంటాక్ట్ జోడించు", "संपर्क जोड़ें"],
  fullName: ["Full name", "పూర్తి పేరు", "पूरा नाम"],
  phone: ["Phone number", "ఫోన్ నంబర్", "फ़ोन नंबर"],
  email: ["Email address", "ఇమెయిల్ చిరునామా", "ईमेल पता"],
  save: ["Save", "సేవ్", "सहेजें"],
  cancel: ["Cancel", "రద్దు", "रद्द करें"],
  edit: ["Edit", "మార్చు", "संपादित करें"],
  delete: ["Delete", "తొలగించు", "हटाएं"],
  logout: ["Log out", "లాగ్ అవుట్", "लॉग आउट"],
  darkMode: ["Dark mode", "డార్క్ మోడ్", "डार्क मोड"],
  language: ["Language", "భాష", "भाषा"],
  notifications: ["Notification settings", "నోటిఫికేషన్ సెట్టింగ్‌లు", "अधिसूचना सेटिंग्स"],
  importantAlerts: ["Important alerts", "ముఖ్యమైన అలర్ట్‌లు", "महत्वपूर्ण अलर्ट"],
  emergencyAlerts: ["Emergency alerts", "అత్యవసర అలర్ట్‌లు", "आपातकालीन अलर्ट"],
  changePassword: ["Change password", "పాస్‌వర్డ్ మార్చు", "पासवर्ड बदलें"],
  deleteAccount: ["Delete account", "ఖాతా తొలగించు", "खाता हटाएं"],
  editProfile: ["Edit profile", "ప్రొఫైల్ ఎడిట్", "प्रोफ़ाइल संपादित करें"],
  noReadings: ["No readings yet", "ఇంకా రీడింగ్‌లు లేవు", "अभी तक कोई रीडिंग नहीं"],
  noContacts: ["No emergency contacts yet", "ఇంకా అత్యవసర సంప్రదింపులు లేవు", "अभी तक कोई आपातकालीन संपर्क नहीं"],
  bpm: ["BPM", "BPM", "BPM"],
  status: ["Status", "స్థితి", "स्थिति"],
  date: ["Date", "తేదీ", "दिनांक"],
  time: ["Time", "సమయం", "समय"],
  alertSent: ["Alert sent", "అలర్ట్ పంపబడింది", "अलर्ट भेजा गया"],
};

const idx: Record<Lang, 0 | 1 | 2> = { en: 0, te: 1, hi: 2 };

interface PrefsValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  dark: boolean;
  setDark: (v: boolean) => void;
  t: (key: keyof typeof DICT | string) => string;
}

const PrefsContext = createContext<PrefsValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [dark, setDarkState] = useState(false);

  useEffect(() => {
    const storedLang = localStorage.getItem("hm_lang") as Lang | null;
    if (storedLang && storedLang in idx) setLangState(storedLang);
    const storedDark = localStorage.getItem("hm_dark");
    if (storedDark === "true") setDarkState(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("hm_lang", l);
  }, []);

  const setDark = useCallback((v: boolean) => {
    setDarkState(v);
    localStorage.setItem("hm_dark", String(v));
  }, []);

  const t = useCallback(
    (key: string) => {
      const entry = DICT[key];
      return entry ? entry[idx[lang]] : key;
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, dark, setDark, t }), [lang, setLang, dark, setDark, t]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PreferencesProvider");
  return ctx;
}
