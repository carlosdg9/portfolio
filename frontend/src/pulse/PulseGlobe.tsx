import { useEffect, useMemo, useRef, useState } from 'react'
import createGlobe, { type Arc, type Globe, type Marker } from 'cobe'
import type { Theme } from '../lib/theme-context'
import type { RadarHealthStatus, RadarSourceHealth } from '../lib/radar'
import { PULSE_EDGE_HUB, PULSE_SOURCE_NODES } from './pulseData'

export interface PulseGlobeProps {
  theme: Theme
  selectedNodeId: string
  flatten: boolean
  healthById: Map<string, RadarSourceHealth>
  ariaLabel: string
}

function statusRgb(status: RadarHealthStatus | undefined, isSelected: boolean): [number, number, number] {
  if (isSelected) {
    return [0.38, 0.65, 0.98] // bright sky-blue highlight
  }
  if (status === 'FAILED') {
    return [0.96, 0.25, 0.37] // rose
  }
  if (status === 'DEGRADED') {
    return [0.96, 0.62, 0.04] // amber
  }
  return [0.16, 0.82, 0.54] // emerald healthy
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
  const diff = ((to - from + Math.PI) % twoPi + twoPi) % twoPi - Math.PI
  return diff
}

export default function PulseGlobe({
  theme,
  selectedNodeId,
  flatten,
  healthById,
  ariaLabel,
}: PulseGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const globeRef = useRef<Globe | null>(null)

  const [webglReady] = useState<boolean>(() => supportsWebGL())
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  // Mutable animation state stored in refs to avoid React re-renders at 60fps
  const phiRef = useRef<number>(1.35)
  const thetaRef = useRef<number>(0.3)
  const targetAnglesRef = useRef<{ phi: number; theta: number } | null>(null)
  const flattenValueRef = useRef<number>(flatten ? 1 : 0)
  const targetFlattenRef = useRef<number>(flatten ? 1 : 0)
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  })
  const pulsePhaseRef = useRef<number>(0)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Rotate smoothly toward the selected source node or Edge hub
  useEffect(() => {
    if (selectedNodeId === PULSE_EDGE_HUB.id) {
      targetAnglesRef.current = PULSE_EDGE_HUB.focusAngles
      return
    }
    const found = PULSE_SOURCE_NODES.find((node) => node.sourceId === selectedNodeId)
    if (found) {
      targetAnglesRef.current = found.focusAngles
    }
  }, [selectedNodeId])

  useEffect(() => {
    targetFlattenRef.current = flatten ? 1 : 0
  }, [flatten])

  const markers = useMemo<Marker[]>(() => {
    const sourceMarkers: Marker[] = PULSE_SOURCE_NODES.map((node) => {
      const isSelected = selectedNodeId === node.sourceId
      const status = healthById.get(node.sourceId)?.status
      return {
        location: node.coordinates,
        size: isSelected ? 0.085 : 0.052,
        color: statusRgb(status, isSelected),
      }
    })

    const hubSelected = selectedNodeId === PULSE_EDGE_HUB.id
    sourceMarkers.push({
      location: PULSE_EDGE_HUB.coordinates,
      size: hubSelected ? 0.105 : 0.08,
      color: hubSelected ? [0.38, 0.65, 0.98] : [0.58, 0.42, 0.98], // violet/sky Edge hub
    })

    return sourceMarkers
  }, [healthById, selectedNodeId])

  const baseArcs = useMemo<Arc[]>(() => {
    return PULSE_SOURCE_NODES.map((node) => {
      const isSelected =
        selectedNodeId === node.sourceId || selectedNodeId === PULSE_EDGE_HUB.id
      const status = healthById.get(node.sourceId)?.status
      return {
        from: node.coordinates,
        to: PULSE_EDGE_HUB.coordinates,
        color: statusRgb(status, isSelected),
        progress: 1,
      }
    })
  }, [healthById, selectedNodeId])

  const markersRef = useRef<Marker[]>(markers)
  const baseArcsRef = useRef<Arc[]>(baseArcs)

  useEffect(() => {
    markersRef.current = markers
    baseArcsRef.current = baseArcs
    globeRef.current?.update({ markers, arcs: baseArcs })
  }, [markers, baseArcs])

  useEffect(() => {
    if (!webglReady || !canvasRef.current || !containerRef.current) return

    const canvas = canvasRef.current
    const container = containerRef.current
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    const initialSize = Math.max(260, Math.min(520, container.clientWidth || 360))

    const isDark = theme === 'dark'

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: initialSize,
      height: initialSize,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: isDark ? 1 : 0,
      diffuse: isDark ? 1.35 : 1.15,
      mapSamples: isMobile ? 11000 : 16000,
      mapBrightness: isDark ? 6.2 : 4.5,
      mapBaseBrightness: isDark ? 0.06 : 0.02,
      baseColor: isDark ? [0.22, 0.22, 0.26] : [0.95, 0.95, 0.97],
      markerColor: [0.16, 0.82, 0.54],
      glowColor: isDark ? [0.12, 0.13, 0.18] : [0.92, 0.93, 0.96],
      arcColor: [0.38, 0.65, 0.98],
      arcWidth: 0.55,
      arcHeight: 0.26,
      markerElevation: 0.015,
      flatten: flattenValueRef.current,
      scale: 1,
      markers: markersRef.current,
      arcs: baseArcsRef.current,
    })

    globeRef.current = globe

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const nextWidth = Math.max(240, Math.min(540, Math.floor(entry.contentRect.width)))
      globe.update({ width: nextWidth, height: nextWidth })
    })
    resizeObserver.observe(container)

    let rafId: number | null = null

    const tick = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = window.requestAnimationFrame(tick)
        return
      }

      // Interpolate 3D <-> 2D morph smoothly
      const flatDelta = targetFlattenRef.current - flattenValueRef.current
      if (Math.abs(flatDelta) > 0.004) {
        flattenValueRef.current += flatDelta * 0.14
      } else {
        flattenValueRef.current = targetFlattenRef.current
      }

      if (!draggingRef.current.active) {
        if (targetAnglesRef.current) {
          const dPhi = shortestAngleDelta(phiRef.current, targetAnglesRef.current.phi)
          const dTheta = targetAnglesRef.current.theta - thetaRef.current
          phiRef.current += dPhi * 0.09
          thetaRef.current += dTheta * 0.09
          if (Math.abs(dPhi) < 0.006 && Math.abs(dTheta) < 0.006) {
            targetAnglesRef.current = null
          }
        } else if (!reducedMotion && flattenValueRef.current < 0.5) {
          phiRef.current += 0.0028
        }
      }

      // Subtle travelling packet pulse along the selected arc
      let animatedArcs = baseArcsRef.current
      if (!reducedMotion) {
        pulsePhaseRef.current = (pulsePhaseRef.current + 0.012) % 1
        const phase = pulsePhaseRef.current
        animatedArcs = baseArcsRef.current.map((arc, idx) => {
          const node = PULSE_SOURCE_NODES[idx]
          const isFocused =
            node &&
            (selectedNodeId === node.sourceId || selectedNodeId === PULSE_EDGE_HUB.id)
          if (!isFocused) {
            return arc
          }
          const head = Math.min(1, 0.25 + phase * 0.75)
          return {
            ...arc,
            progress: [0, head],
          }
        })
      }

      globe.update({
        phi: phiRef.current,
        theta: thetaRef.current,
        flatten: flattenValueRef.current,
        arcs: animatedArcs,
      })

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
  }, [theme, webglReady, reducedMotion, selectedNodeId])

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

  if (!webglReady) {
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className="flex aspect-square w-full max-w-md items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 p-6 text-center font-mono text-xs text-muted-foreground"
      >
        <span>{ariaLabel}</span>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-square w-full max-w-[440px] select-none"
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
    </div>
  )
}
