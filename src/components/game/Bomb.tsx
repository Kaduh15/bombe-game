import { useEffect, useRef } from 'react'
import { animate, createScope } from 'animejs'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export type BombIntensity = 'calm' | 'warning' | 'critical'

interface BombProps {
  /** Progresso queimado do pavio: 0 (início) a 1 (explodiu) */
  progress: number
  intensity: BombIntensity
  className?: string
}

/**
 * O pavio é desenhado do corpo da bomba (posição 0) em direção à ponta
 * (posição 1). Com strokeDashoffset = progress, a parte queimada cresce
 * da ponta em direção à bomba; a chama acompanha o bordo da queima em
 * getPointAtLength(1 - progress).
 */
const FUSE_PATH = 'M 100 116 C 86 94, 72 82, 64 64 C 56 46, 48 32, 40 22 C 34 15, 33 9, 32 4'
const FUSE_TIP = { x: 32, y: 4 }
const FUSE_ROOT = { x: 100, y: 116 }

export function Bomb({ progress, intensity, className = '' }: BombProps) {
  const root = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const fuseLengthRef = useRef<number | null>(null)
  const reduced = useReducedMotion()

  const clamped = Math.min(1, Math.max(0, progress))

  useEffect(() => {
    if (reduced) return
    const scope = createScope({ root }).add(() => {
      const duration = intensity === 'critical' ? 90 : 180
      animate('.bomb-fire', {
        scale: [
          { to: 1.15, duration, ease: 'inOut(2)' },
          { to: 0.85, duration, ease: 'inOut(2)' },
        ],
        loop: true,
      })
    })
    return () => scope.revert()
  }, [intensity, reduced])

  // Chama no bordo da queima. Fallback linear enquanto o path não está pronto.
  let firePos = {
    x: FUSE_TIP.x + (FUSE_ROOT.x - FUSE_TIP.x) * clamped,
    y: FUSE_TIP.y + (FUSE_ROOT.y - FUSE_TIP.y) * clamped,
  }
  if (pathRef.current) {
    if (fuseLengthRef.current === null) {
      fuseLengthRef.current = pathRef.current.getTotalLength()
    }
    const p = pathRef.current.getPointAtLength((1 - clamped) * fuseLengthRef.current)
    firePos = { x: p.x, y: p.y }
  }

  const critical = intensity === 'critical'
  const warning = intensity === 'warning'

  return (
    <div ref={root} className={`relative inline-flex ${className}`}>
      <svg
        viewBox="0 0 200 260"
        className="h-auto w-full"
        role="img"
        aria-label="Bomba com pavio queimando"
      >
        <defs>
          <radialGradient id="bombBodyGrad" cx="0.4" cy="0.35" r="0.8">
            <stop offset="0%" stopColor="#6a6b9e" />
            <stop offset="45%" stopColor="#43456f" />
            <stop offset="100%" stopColor="#20214a" />
          </radialGradient>
          <linearGradient id="bombMetalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a3a8c0" />
            <stop offset="55%" stopColor="#6d7190" />
            <stop offset="100%" stopColor="#4a4d68" />
          </linearGradient>
        </defs>

        {/* Pavio queimado (base escura, sempre visível) */}
        <path
          d={FUSE_PATH}
          fill="none"
          stroke="#3f2c1a"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Pavio aceso (trecho restante, some da ponta para a bomba) */}
        <path
          ref={pathRef}
          pathLength={1}
          d={FUSE_PATH}
          fill="none"
          stroke="#c98a4b"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="1"
          strokeDashoffset={clamped}
          style={{ transition: 'stroke-dashoffset 0.12s linear' }}
        />

        {/* Chama + brasas no bordo da queima */}
        {/* g externo: posição (CSS transform com transição para movimento suave).
            g interno .bomb-fire: recebe o scale do anime.js, que sobrescreveria
            o translate se estivessem no mesmo elemento. */}
        <g
          style={{
            transform: `translate(${firePos.x}px, ${firePos.y}px)`,
            transition: 'transform 0.12s linear',
          }}
        >
          <g className="bomb-fire">
          {!reduced && (
            <>
              <circle r="16" fill="#ff6b6b" opacity="0.4">
                <animate attributeName="r" values="13;19;13" dur="0.5s" repeatCount="indefinite" />
              </circle>
              <circle cx="4" cy="-3" r="2" fill="#ffb35c">
                <animate attributeName="cy" values="0;-22" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="cx" values="0;8" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.6s" repeatCount="indefinite" />
              </circle>
              <circle cx="-4" cy="-3" r="1.5" fill="#ff6b6b">
                <animate attributeName="cy" values="0;-18" dur="0.8s" repeatCount="indefinite" />
                <animate attributeName="cx" values="0;-6" dur="0.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="0.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="6" cy="0" r="1.2" fill="#ffe66d">
                <animate attributeName="cy" values="0;-14" dur="0.45s" repeatCount="indefinite" />
                <animate attributeName="cx" values="0;4" dur="0.45s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="0.45s" repeatCount="indefinite" />
              </circle>
            </>
          )}
          <path d="M 0 -20 C 9 -11 9 -2 4 2 C 2 5 -2 5 -4 2 C -9 -2 -9 -11 0 -20 Z" fill="#ff6b35" />
          <path d="M 0 -12 C 6 -6 6 -1 3 1 C 1 3 -1 3 -3 1 C -6 -1 -6 -6 0 -12 Z" fill="#ffd166" />
          <circle cx="0" cy="-2" r="2" fill="#fffbe8" />
        </g>
        </g>

        {/* Corpo da bomba */}
        <g
          className={`bomb-body ${critical ? 'bomb-shake' : ''}`}
          style={{
            filter:
              warning || critical
                ? 'drop-shadow(0 0 18px rgba(255,107,107,0.8))'
                : undefined,
          }}
        >
          {/* Connector metálico onde o pavio liga à bomba */}
          <rect x="86" y="112" width="28" height="20" rx="6" fill="url(#bombMetalGrad)" stroke="#31344c" strokeWidth="2" />
          <rect x="90" y="114" width="20" height="5" rx="2.5" fill="#c4c8dd" opacity="0.7" />

          <ellipse cx="100" cy="185" rx="72" ry="60" fill="url(#bombBodyGrad)" />
          <ellipse cx="100" cy="185" rx="72" ry="60" fill="none" stroke="#141430" strokeWidth="3" />

          {/* Brilho specular no canto superior-esquerdo */}
          <ellipse cx="76" cy="168" rx="26" ry="15" fill="#ffffff" opacity="0.12" transform="rotate(-18 76 168)" />

          {/* Sombra interna na base */}
          <ellipse cx="100" cy="202" rx="48" ry="20" fill="#13132c" opacity="0.5" />
        </g>

        {/* Sombra projetada no chão */}
        <ellipse cx="100" cy="246" rx="54" ry="9" fill="#101027" opacity="0.55" />
      </svg>
    </div>
  )
}
