import { createContext, useContext } from 'react'

export type Language = 'es' | 'en' | 'pl' | 'de' | 'fr' | 'it'

export interface LanguageMeta {
  code: Language
  shortCode: string
  nativeName: string
  flag: string
  intlLocale: string
}

export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  { code: 'es', shortCode: 'ES', nativeName: 'Español', flag: '🇪🇸', intlLocale: 'es-ES' },
  { code: 'en', shortCode: 'EN', nativeName: 'English', flag: '🇬🇧', intlLocale: 'en-US' },
  { code: 'pl', shortCode: 'PL', nativeName: 'Polski', flag: '🇵🇱', intlLocale: 'pl-PL' },
  { code: 'de', shortCode: 'DE', nativeName: 'Deutsch', flag: '🇩🇪', intlLocale: 'de-DE' },
  { code: 'fr', shortCode: 'FR', nativeName: 'Français', flag: '🇫🇷', intlLocale: 'fr-FR' },
  { code: 'it', shortCode: 'IT', nativeName: 'Italiano', flag: '🇮🇹', intlLocale: 'it-IT' },
] as const

export function getLanguageMeta(lang: Language): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((entry) => entry.code === lang) ?? SUPPORTED_LANGUAGES[0]
}

const SUPPORTED_CODES = new Set<string>(SUPPORTED_LANGUAGES.map((entry) => entry.code))

export function isSupportedLanguage(value: string | null | undefined): value is Language {
  return Boolean(value && SUPPORTED_CODES.has(value))
}

export type HeroIconKind = 'verified' | 'cloud' | 'shield' | 'bolt' | 'branch'

export interface HeroHighlight {
  icon: HeroIconKind
  text: string
}

export interface Translations {
  nav: {
    primaryNavAria: string
    about: string
    projects: string
    techNews: string
    techNewsAria: string
    contact: string
    cv: string
    cvAria: string
    learn: string
    learnAria: string
    toggleTheme: string
    toggleLanguage: string
    selectLanguageAria: string
    homeAria: string
  }
  hero: {
    badge: string
    highlights: HeroHighlight[]
    roleLabel: string
    roleValue: string
    stackLabel: string
    stackValue: string
    locationLabel: string
    locationValue: string
    emailLabel: string
    copyEmail: string
    copiedEmail: string
    cvBannerTitle: string
    cvBannerSubtitle: string
    cvCta: string
  }
  intelBanner: {
    regionLabel: string
    badge: string
    loading: string
    previousItem: string
    nextItem: string
    viewAll: string
    viewAllAria: string
  }
  about: {
    title: string
    paragraphs: string[]
  }
  projects: {
    title: string
    loading: string
    error: string
    empty: string
    present: string
    expandAria: string
    noDescription: string
    visitLive: string
    viewRepo: string
    statusLabels: Record<string, string>
  }
  contact: {
    title: string
    subtitle: string
    emailTitle: string
    emailSubtitle: string
    githubTitle: string
    githubSubtitle: string
    linkedinTitle: string
    linkedinSubtitle: string
  }
  footer: {
    builtWith: string
    rights: string
  }
}

export interface LanguageContextValue {
  lang: Language
  setLang: (lang: Language) => void
  toggleLanguage: () => void
  t: Translations
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}
