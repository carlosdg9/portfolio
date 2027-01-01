import { useEffect, useMemo, useRef, useState } from 'react'
import createGlobe, { type Globe, type Marker } from 'cobe'
import type { Language } from '../lib/language'
import type { Theme } from '../lib/theme-context'
import {
  PULSE_COPY,
  formatCountryDisplayName,
  focusAnglesForLocation,
  type GlobeCountryPoint,
} from './pulseData'

export interface PulseGlobeProps {
  theme: Theme
  lang: Language
  points: GlobeCountryPoint[]
  selectedPointId: string | null
  activeCountryFilter: string | null
  flatten: boolean
  ariaLabel: string
  onSelectPoint: (point: GlobeCountryPoint) => void
  onFilterCountry: (countryCode: string) => void
}

const GLOBE_RADIUS = 0.8
const MARKER_ELEVATION = 0.015

function latLngToVec([lat, lng]: [number, number]): [number, number, number] {
  const a = (lat * Math.PI) / 180
  const r = (lng * Math.PI) / 180 - Math.PI
  const c = Math.cos(a)
  return [-c * Math.cos(r), Math.sin(a), c * Math.sin(r)]
}

function projectPoint(
  coords: [number, number],
  phi: number,
  theta: number,
  flatten: number,
  width: number,
  height: number,
): { x: number; y: number; visible: boolean } {
  const base = latLngToVec(coords)
  const rMag = GLOBE_RADIUS + MARKER_ELEVATION
  const scaled: [number, number, number] = [base[0] * rMag, base[1] * rMag, base[2] * rMag]

  const cosPhi = Math.cos(phi)
  const sinPhi = Math.sin(phi)
  const rot: [number, number, number] = [
    cosPhi * scaled[0] + sinPhi * scaled[2],
    scaled[1],
    cosPhi * scaled[2] - sinPhi * scaled[0],
  ]

  const r = Math.max(1 - flatten, 0.01)
  const o = GLOBE_RADIUS / r
  const i = theta * r
  const f = Math.cos(i)
  const c = Math.sin(i)
  const s = Math.hypot(rot[0], rot[1], rot[2])
  const m = Math.atan2(rot[0], rot[2])
  const u = r * Math.asin(Math.max(-1, Math.min(1, rot[1] / s)))
  const v = r * m
  const d = o + s - GLOBE_RADIUS
  const h = Math.cos(u) * Math.sin(v) * d
  const A = Math.sin(u) * d
  const b = Math.cos(u) * Math.cos(v) * d
  const g = f * A - c * (b + GLOBE_RADIUS - o)

  const aspect = width / height
  const rSin = Math.sin(Math.min(r * Math.PI, Math.PI / 2)) / r
  const oSin = Math.sin((r * Math.PI) / 2) / r
  const E = Math.min(aspect / rSin, 1 / oSin) / Math.min(aspect, 1)

  const visible =
    (c * A + f * b >= 0 || Math.hypot(h, g - c * (o - GLOBE_RADIUS)) >= o) &&
    (r >= 0.5 || Math.abs(m) <= Math.PI)

  return {
    x: (h / aspect) * E * 0.5 + 0.5,
    y: -g * E * 0.5 + 0.5,
    visible,
  }
}

function pointColorRgb(point: GlobeCountryPoint, isHighlighted: boolean): [number, number, number] {
  if (isHighlighted) {
    return [0.22, 0.62, 0.98] // focused sky blue
  }
  if (point.kind === 'mentioned') {
    return [0.96, 0.62, 0.12] // warm amber for countries mentioned in stories
  }
  if (point.worstStatus === 'FAILED') {
    return [0.95, 0.28, 0.42] // rose
  }
  if (point.worstStatus === 'DEGRADED') {
    return [0.96, 0.62, 0.04] // amber
  }
  if (point.kind === 'both') {
    return [0.46, 0.58, 0.98] // indigo-cyan for both origin and mentioned
  }
  return [0.14, 0.8, 0.54] // emerald for active source origins
}

function pointDotClasses(point: GlobeCountryPoint, isHighlighted: boolean): string {
  if (isHighlighted) return 'bg-sky-500 ring-sky-400/50'
  if (point.kind === 'mentioned') return 'bg-amber-500 ring-amber-400/50'
  if (point.kind === 'both') return 'bg-indigo-500 ring-indigo-400/50'
  return 'bg-emerald-500 ring-emerald-400/50'
}

function pointPulseRingClasses(point: GlobeCountryPoint, isHighlighted: boolean): string {
  if (isHighlighted) return 'bg-sky-400'
  if (point.kind === 'mentioned') return 'bg-amber-400'
  if (point.kind === 'both') return 'bg-indigo-400'
  return 'bg-emerald-400'
}

function getGlobePalette(theme: Theme) {
  const isDark = theme === 'dark'
  return {
    dark: isDark ? 1 : 0,
    diffuse: isDark ? 1.35 : 1.15,
    mapBrightness: isDark ? 6.5 : 4.4,
    mapBaseBrightness: isDark ? 0.08 : 0.03,
    baseColor: (isDark ? [0.16, 0.19, 0.27] : [0.95, 0.95, 0.96]) as [number, number, number],
    glowColor: (isDark ? [0.09, 0.13, 0.24] : [0.9, 0.92, 0.95]) as [number, number, number],
  }
}

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const probe = document.createElement('canvas')
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

function shortestAngleDelta(from: number, to: number): number {
  const twoPi = Math.PI * 2
  return (((to - from + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI
}

export default function PulseGlobe({
  theme,
  lang,
  points,
  selectedPointId,
  activeCountryFilter,
  flatten,
  ariaLabel,
  onSelectPoint,
  onFilterCountry,
}: PulseGlobeProps) {
  const copy = PULSE_COPY[lang]
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const globeRef = useRef<Globe | null>(null)
  const pinRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  const [webglReady] = useState<boolean>(() => supportsWebGL())
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null)
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  // Mutable animation refs so hovering or theme changes NEVER destroy/recreate the WebGL context
  const hoveredPointIdRef = useRef<string | null>(null)
  const reducedMotionRef = useRef<boolean>(reducedMotion)
  const themeRef = useRef<Theme>(theme)
  const phiRef = useRef<number>(1.85)
  const thetaRef = useRef<number>(0.36)
  const targetAnglesRef = useRef<{ phi: number; theta: number } | null>(null)
  const flattenValueRef = useRef<number>(flatten ? 1 : 0)
  const targetFlattenRef = useRef<number>(flatten ? 1 : 0)
  const canvasSizeRef = useRef<number>(360)
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  })
  const pointsRef = useRef<GlobeCountryPoint[]>(points)

  useEffect(() => {
    pointsRef.current = points
  }, [points])

  useEffect(() => {
    hoveredPointIdRef.current = hoveredPointId
  }, [hoveredPointId])

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    themeRef.current = theme
    globeRef.current?.update(getGlobePalette(theme))
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Rotate smoothly toward selected point
  useEffect(() => {
    if (!selectedPointId) return
    const found = points.find((p) => p.id === selectedPointId)
    if (found) {
      targetAnglesRef.current = focusAnglesForLocation(found.coordinates)
    }
  }, [selectedPointId, points])

  useEffect(() => {
    targetFlattenRef.current = flatten ? 1 : 0
  }, [flatten])

  const markers = useMemo<Marker[]>(() => {
    return points.map((point) => {
      const isHighlighted =
        point.id === selectedPointId ||
        point.id === hoveredPointId ||
        (activeCountryFilter !== null && point.countryCode === activeCountryFilter)
      return {
        location: point.coordinates,
        size: isHighlighted ? 0.088 : point.kind === 'mentioned' ? 0.058 : 0.064,
        color: pointColorRgb(point, isHighlighted),
      }
    })
  }, [points, selectedPointId, hoveredPointId, activeCountryFilter])

  const markersRef = useRef<Marker[]>(markers)

  useEffect(() => {
    markersRef.current = markers
    globeRef.current?.update({ markers })
  }, [markers])

  // Single persistent WebGL lifecycle — never destroyed on hover or theme toggle
  useEffect(() => {
    if (!webglReady || !canvasRef.current || !containerRef.current) return

    const canvas = canvasRef.current
    const container = containerRef.current
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    const initialSize = Math.max(260, Math.min(520, container.clientWidth || 360))
    canvasSizeRef.current = initialSize

    const palette = getGlobePalette(themeRef.current)

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: initialSize,
      height: initialSize,
      phi: phiRef.current,
      theta: thetaRef.current,
      ...palette,
      mapSamples: isMobile ? 11000 : 16000,
      markerColor: [0.14, 0.8, 0.54],
      markerElevation: MARKER_ELEVATION,
      flatten: flattenValueRef.current,
      scale: 1,
      markers: markersRef.current,
      arcs: [], // Zero arcs — real points & pulses only
    })

    globeRef.current = globe

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const nextWidth = Math.max(240, Math.min(540, Math.floor(entry.contentRect.width)))
      canvasSizeRef.current = nextWidth
      globe.update({ width: nextWidth, height: nextWidth })
    })
    resizeObserver.observe(container)

    let rafId: number | null = null

    const tick = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = window.requestAnimationFrame(tick)
        return
      }

      const flatDelta = targetFlattenRef.current - flattenValueRef.current
      if (Math.abs(flatDelta) > 0.004) {
        flattenValueRef.current += flatDelta * 0.14
      } else {
        flattenValueRef.current = targetFlattenRef.current
      }

      const pauseRotation = draggingRef.current.active || hoveredPointIdRef.current !== null
      if (!pauseRotation) {
        if (targetAnglesRef.current) {
          const dPhi = shortestAngleDelta(phiRef.current, targetAnglesRef.current.phi)
          const dTheta = targetAnglesRef.current.theta - thetaRef.current
          phiRef.current += dPhi * 0.09
          thetaRef.current += dTheta * 0.09
          if (Math.abs(dPhi) < 0.006 && Math.abs(dTheta) < 0.006) {
            targetAnglesRef.current = null
          }
        } else if (!reducedMotionRef.current && flattenValueRef.current < 0.5) {
          phiRef.current += 0.0022
        }
      }

      globe.update({
        phi: phiRef.current,
        theta: thetaRef.current,
        flatten: flattenValueRef.current,
      })

      // Project interactive HTML pin buttons smoothly without triggering React state updates
      const size = canvasSizeRef.current
      for (const point of pointsRef.current) {
        const el = pinRefs.current.get(point.id)
        if (!el) continue
        const projected = projectPoint(
          point.coordinates,
          phiRef.current,
          thetaRef.current,
          flattenValueRef.current,
          size,
          size,
        )
        const px = projected.x * size
        const py = projected.y * size
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`
        el.style.opacity = projected.visible ? '1' : '0'
        el.style.pointerEvents = projected.visible && !draggingRef.current.active ? 'auto' : 'none'
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      resizeObserver.disconnect()
      globe.destroy()
      globeRef.current = null
    }
  }, [webglReady])

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    draggingRef.current = {
      active: true,
      lastX: event.clientX,
      lastY: event.clientY,
    }
    targetAnglesRef.current = null
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current.active) return
    const dx = event.clientX - draggingRef.current.lastX
    const dy = event.clientY - draggingRef.current.lastY
    draggingRef.current.lastX = event.clientX
    draggingRef.current.lastY = event.clientY

    phiRef.current += dx * 0.007
    thetaRef.current = Math.max(-0.65, Math.min(0.75, thetaRef.current + dy * 0.005))
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current.active) return
    draggingRef.current.active = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const activeTooltipPoint = useMemo(() => {
    const targetId = hoveredPointId ?? selectedPointId
    if (!targetId) return null
    return points.find((p) => p.id === targetId) ?? null
  }, [hoveredPointId, selectedPointId, points])

  if (!webglReady) {
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className="flex aspect-square w-full max-w-md flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-surface/50 p-6 text-center font-mono text-xs text-muted-foreground"
      >
        <span>{ariaLabel}</span>
        <div className="flex flex-wrap justify-center gap-1.5">
          {points.map((point) => (
            <button
              key={point.id}
              type="button"
              onClick={() => onSelectPoint(point)}
              className="rounded-md border border-line bg-background px-2 py-1 text-[11px] text-foreground hover:bg-muted"
            >
              {formatCountryDisplayName(point.countryCode, lang, point.label)} · {point.label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-square w-full max-w-[440px] select-none overflow-hidden rounded-2xl"
    >
      <canvas
        ref={canvasRef}
        aria-label={ariaLabel}
        role="img"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="size-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Interactive projected marker targets with living pulse halo */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {points.map((point) => {
          const isHighlighted =
            point.id === selectedPointId ||
            point.id === hoveredPointId ||
            (activeCountryFilter !== null && point.countryCode === activeCountryFilter)
          const countryName = formatCountryDisplayName(point.countryCode, lang, point.label)
          return (
            <button
              key={point.id}
              ref={(node) => {
                if (node) {
                  pinRefs.current.set(point.id, node)
                } else {
                  pinRefs.current.delete(point.id)
                }
              }}
              type="button"
              aria-label={`${countryName} (${point.label}) — ${copy.globeNewsLinked(point.newsCount)}`}
              onMouseEnter={() => setHoveredPointId(point.id)}
              onMouseLeave={() => setHoveredPointId((prev) => (prev === point.id ? null : prev))}
              onFocus={() => setHoveredPointId(point.id)}
              onBlur={() => setHoveredPointId((prev) => (prev === point.id ? null : prev))}
              onClick={() => onSelectPoint(point)}
              style={{ opacity: 0 }}
              className="group absolute top-0 left-0 flex size-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
            >
              {!reducedMotion && isHighlighted && (
                <span
                  aria-hidden="true"
                  className={`absolute size-4 animate-ping rounded-full opacity-55 ${pointPulseRingClasses(point, isHighlighted)}`}
                />
              )}
              <span
                className={`relative size-2.5 rounded-full ring-4 transition-transform duration-150 group-hover:scale-125 ${pointDotClasses(point, isHighlighted)} ${
                  isHighlighted ? 'scale-125' : ''
                }`}
              />
            </button>
          )
        })}
      </div>

      {/* Live interactive floating tooltip */}
      {activeTooltipPoint && (
        <div className="pointer-events-auto absolute right-2.5 bottom-2.5 left-2.5 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-background/92 px-3 py-2 shadow-lg backdrop-blur-md">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-xs font-semibold text-foreground">
                {formatCountryDisplayName(
                  activeTooltipPoint.countryCode,
                  lang,
                  activeTooltipPoint.label,
                )}
              </span>
              {activeTooltipPoint.kind !== 'mentioned' && (
                <span className="font-mono text-[10px] text-muted-foreground">
                  · {activeTooltipPoint.label}
                </span>
              )}
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
              {activeTooltipPoint.sourceIds.length > 0 && (
                <>
                  <span>{copy.globeSourcesLinked(activeTooltipPoint.sourceIds.length)}</span>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              <span>{copy.globeNewsLinked(activeTooltipPoint.newsCount)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onFilterCountry(activeTooltipPoint.countryCode)}
            className="shrink-0 rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copy.globeFilterByCountry(
              formatCountryDisplayName(
                activeTooltipPoint.countryCode,
                lang,
                activeTooltipPoint.label,
              ),
            )}
          </button>
        </div>
      )}
    </div>
  )
}
