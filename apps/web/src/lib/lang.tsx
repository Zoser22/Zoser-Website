"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "EN" | "AR";

type LangCtx = {
  lang: Lang;
  isAr: boolean;
  setLang: (lang: Lang) => void;
  t: (en: string, ar: string) => string;
};

const Ctx = createContext<LangCtx>({
  lang: "EN",
  isAr: false,
  setLang: () => {},
  t: (en) => en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("EN");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zoser-lang");
      void saved;
    } catch {}
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.lang = lang;
    html.lang = lang === "AR" ? "ar" : "en";
    html.dir = lang === "AR" ? "rtl" : "ltr";
    try {
      localStorage.setItem("zoser-lang", lang);
    } catch {}
  }, [lang]);

  const value = useMemo<LangCtx>(
    () => ({
      lang,
      isAr: lang === "AR",
      setLang,
      t: (en, ar) => (lang === "AR" ? ar : en),
    }),
    [lang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}
