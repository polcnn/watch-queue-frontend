"use client";

import { useAppDispatch, useAppSelector } from "@/store";
import { localeActions } from "@/store/locale/action";
import { selectLocale } from "@/store/locale/selector";
import { t as translate } from "@/i18n/config";
import type { Locale, TranslationKey } from "@/i18n/config";
import { LOCALE_COOKIE_KEY, LOCALE_COOKIE_MAX_AGE } from "@/constants/locale.constants";

export const useLocale = () => {
  const dispatch = useAppDispatch();
  const locale = useAppSelector(selectLocale);

  const setLocale = (next: Locale) => {
    document.cookie = `${LOCALE_COOKIE_KEY}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;
    dispatch(localeActions.setLocale(next));
  };

  const t = (key: TranslationKey) => translate(locale, key);

  return { locale, setLocale, t };
};
