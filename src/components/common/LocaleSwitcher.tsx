"use client";

import { useLocale } from "@/hooks/useLocale";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";

const LOCALES: { value: Locale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "th", label: "TH" },
];

const LocaleSwitcher = () => {
  const { locale, setLocale } = useLocale();
  const activeIndex = LOCALES.findIndex((l) => l.value === locale);

  return (
    <div className="relative flex items-center rounded-full bg-muted p-0.5">
      <span
        className="absolute left-0.5 h-[calc(100%-4px)] w-8 rounded-full bg-background shadow-sm transition-transform duration-200 ease-in-out"
        style={{ transform: `translateX(${activeIndex * 32}px)` }}
      />

      {LOCALES.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => setLocale(value)}
          className={cn(
            "relative z-10 flex h-7 w-8 items-center justify-center text-[11px] font-semibold transition-colors duration-200",
            locale === value ? "text-foreground" : "text-muted-foreground hover:text-foreground/70",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default LocaleSwitcher;
