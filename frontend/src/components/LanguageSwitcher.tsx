import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  SUPPORTED_LANGUAGES,
  getLanguageMeta,
  useLanguage,
  type Language,
} from '../lib/language'

export interface LanguageSwitcherProps {
  compactOnMobile?: boolean
}

export default function LanguageSwitcher({ compactOnMobile = true }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage()
  const activeMeta = getLanguageMeta(lang)
  const listboxId = useId()

  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    SUPPORTED_LANGUAGES.findIndex((item) => item.code === lang),
  )

  const rootRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleGlobalKeyDown)
    }
  }, [open])

  function openMenu() {
    const activeIdx = SUPPORTED_LANGUAGES.findIndex((item) => item.code === lang)
    setHighlightedIndex(activeIdx >= 0 ? activeIdx : 0)
    setOpen(true)
  }

  function selectLanguage(code: Language) {
    setLang(code)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!open) return
    if (rootRef.current && !rootRef.current.contains(event.relatedTarget as Node | null)) {
      setOpen(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        openMenu()
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % SUPPORTED_LANGUAGES.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlightedIndex(
        (prev) => (prev - 1 + SUPPORTED_LANGUAGES.length) % SUPPORTED_LANGUAGES.length,
      )
    } else if (event.key === 'Home') {
      event.preventDefault()
      setHighlightedIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setHighlightedIndex(SUPPORTED_LANGUAGES.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const picked = SUPPORTED_LANGUAGES[highlightedIndex]
      if (picked) {
        selectLanguage(picked.code)
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  const highlightedOption = SUPPORTED_LANGUAGES[highlightedIndex]
  const activeDescendantId =
    open && highlightedOption ? `${listboxId}-${highlightedOption.code}` : undefined

  return (
    <div ref={rootRef} className="relative" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={activeDescendantId}
        aria-label={`${t.nav.selectLanguageAria}: ${activeMeta.nativeName}`}
        title={activeMeta.nativeName}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className="flex h-10 touch-manipulation items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link sm:h-8 sm:rounded-lg sm:px-2.5"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="size-3.5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"
          />
        </svg>
        <span className={compactOnMobile ? 'hidden sm:inline' : 'inline'}>
          {activeMeta.nativeName}
        </span>
        <span
          className={
            compactOnMobile
              ? 'font-mono text-[11px] font-semibold uppercase sm:hidden'
              : 'rounded bg-background/80 px-1 py-0.5 font-mono text-[10px] uppercase text-muted-foreground'
          }
        >
          {activeMeta.shortCode}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className={`size-3.5 text-muted-foreground transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={t.nav.selectLanguageAria}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="absolute right-0 z-50 mt-2 w-52 origin-top-right overflow-hidden rounded-xl border border-line bg-background p-1 shadow-xl ring-1 ring-black/5 dark:ring-white/10"
          >
            {SUPPORTED_LANGUAGES.map((item, idx) => {
              const isSelected = item.code === lang
              const isHighlighted = idx === highlightedIndex
              return (
                <li
                  id={`${listboxId}-${item.code}`}
                  key={item.code}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectLanguage(item.code)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                    isSelected
                      ? 'bg-foreground font-medium text-background'
                      : isHighlighted
                        ? 'bg-muted text-foreground'
                        : 'text-foreground/90 hover:bg-surface'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-sm leading-none">
                      {item.flag}
                    </span>
                    <span>{item.nativeName}</span>
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                      isSelected
                        ? 'bg-background/15 text-background'
                        : 'bg-surface text-muted-foreground'
                    }`}
                  >
                    {item.shortCode}
                  </span>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
