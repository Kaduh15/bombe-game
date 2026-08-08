import { useEffect, useMemo, useRef } from 'react'
import { playSound } from '@/audio/sounds'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ExplosionProps {
  soundEnabled: boolean
  onComplete: () => void
}

const EMBER_COUNT = 18
const EMBER_COLORS = ['#ff6b6b', '#ffe66d', '#ff9f43', '#ffffff', '#e5534b']

interface Ember {
  id: number
  color: string
  tx: number
  ty: number
  size: number
}

const BURST_RAYS = ['#ff9f43', '#ff6b4b', '#ffc93c', '#e5534b', '#ff8a5c']

function makeSpike(angleDeg: number, R: number, base: number, halfSpreadDeg: number): string {
  const rad = (d: number) => (d * Math.PI) / 180
  const tip = [200 + Math.cos(rad(angleDeg)) * R, 200 + Math.sin(rad(angleDeg)) * R]
  const b1 = [200 + Math.cos(rad(angleDeg - halfSpreadDeg)) * base, 200 + Math.sin(rad(angleDeg - halfSpreadDeg)) * base]
  const b2 = [200 + Math.cos(rad(angleDeg + halfSpreadDeg)) * base, 200 + Math.sin(rad(angleDeg + halfSpreadDeg)) * base]
  return `${b1[0]},${b1[1]} ${tip[0]},${tip[1]} ${b2[0]},${b2[1]}`
}

/**
 * Explosão estilo 💥 em vetor: raios irregulares e caóticos (como o emoji),
 * núcleo branco/amarelo e faíscas — nítida em qualquer resolução.
 */
function ExplosionBurst() {
  const spikes = useMemo(() => {
    const out: { points: string; color: string }[] = []
    const N = 36
    for (let i = 0; i < N; i++) {
      const angle = (i * 360) / N + (Math.random() - 0.5) * 18
      const R = 125 + Math.random() * 95
      const base = 45 + Math.random() * 28
      const spread = 7 + Math.random() * 10
      out.push({
        points: makeSpike(angle, R, base, spread),
        color: BURST_RAYS[Math.floor(Math.random() * BURST_RAYS.length)],
      })
    }
    return out
  }, [])

  const sparks = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const angle = Math.random() * Math.PI * 2
        const r = 80 + Math.random() * 70
        return { id: i, x: 200 + Math.cos(angle) * r, y: 200 + Math.sin(angle) * r, s: 4 + Math.random() * 7 }
      }),
    [],
  )

  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      {spikes.map((s, i) => (
        <polygon
          key={i}
          points={s.points}
          fill={s.color}
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ))}
      <circle cx="200" cy="200" r="70" fill="#ffc93c" stroke="#ffffff" strokeWidth="3" />
      <circle cx="200" cy="200" r="50" fill="#ffffff" stroke="#ffdf6b" strokeWidth="3" />
      <circle cx="200" cy="200" r="16" fill="#ffdf6b" opacity="0.7" />
      {sparks.map((sp) => (
        <circle key={sp.id} cx={sp.x} cy={sp.y} r={sp.s} fill="#ffffff" />
      ))}
    </svg>
  )
}

/**
 * Explosão estilo 💥: burst vetorial gigante de tela inteira + flash
 * branco, anel de shockwave, brasas e tremor da tela. Tudo em CSS/SVG
 * puros para máxima robustez, nitidez e impacto visual.
 */
export function Explosion({ soundEnabled, onComplete }: ExplosionProps) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const embers = useMemo<Ember[]>(
    () =>
      Array.from({ length: EMBER_COUNT }, (_, i) => {
        const angle = (Math.PI * 2 * i) / EMBER_COUNT + Math.random() * 0.5
        const distance = 150 + Math.random() * 320
        return {
          id: i,
          color: EMBER_COLORS[i % EMBER_COLORS.length],
          tx: Math.cos(angle) * distance,
          ty: Math.sin(angle) * distance,
          size: 12 + Math.random() * 22,
        }
      }),
    [],
  )

  useEffect(() => {
    if (soundEnabled) {
      playSound('explosion', 0.9)
    }
    const t = window.setTimeout(onComplete, reduced ? 700 : 2000)
    return () => window.clearTimeout(t)
  }, [reduced, soundEnabled, onComplete])

  return (
    <div
      ref={root}
      className="bomb-explosion-scene fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      <div className="bomb-explosion-flash absolute inset-0" />

      {!reduced && (
        <div className="bomb-explosion-shake absolute inset-0">
          {/* Anel de shockwave */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="bomb-explosion-ring" />
          </div>

          {/* Burst vetorial gigante */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div
              className="bomb-explosion-burst"
              style={{ width: 'min(80vw, 80vh)', height: 'min(80vw, 80vh)' }}
            >
              <ExplosionBurst />
            </div>
          </div>

          {/* Brasas */}
          {embers.map((e) => (
            <div
              key={e.id}
              className="bomb-explosion-ember"
              style={
                {
                  width: e.size,
                  height: e.size,
                  marginLeft: -e.size / 2,
                  marginTop: -e.size / 2,
                  backgroundColor: e.color,
                  '--tx': `${e.tx}px`,
                  '--ty': `${e.ty}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
