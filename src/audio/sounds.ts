/**
 * Gerenciador de áudio usando Web Audio API.
 * Sintetiza efeitos sonoros curtos em tempo real — não requer arquivos
 * de áudio externos e funciona 100% offline.
 */

export type SoundId =
  | 'tick'
  | 'go'
  | 'correct'
  | 'bonus'
  | 'explosion'
  | 'gameover'
  | 'click'

type SoundConfig = {
  freq: number
  duration: number
  type: OscillatorType
  slideTo?: number
}

const SOUNDS: Record<SoundId, SoundConfig | SoundConfig[]> = {
  tick: { freq: 440, duration: 0.08, type: 'square' },
  go: { freq: 880, duration: 0.25, type: 'square' },
  click: { freq: 600, duration: 0.06, type: 'sine' },
  correct: [
    { freq: 523.25, duration: 0.12, type: 'sine' },
    { freq: 783.99, duration: 0.18, type: 'sine' },
  ],
  bonus: [
    { freq: 659.25, duration: 0.1, type: 'sine' },
    { freq: 783.99, duration: 0.1, type: 'sine' },
    { freq: 1046.5, duration: 0.16, type: 'sine' },
  ],
  explosion: { freq: 120, duration: 0.7, type: 'sawtooth', slideTo: 30 },
  gameover: { freq: 200, duration: 0.5, type: 'triangle', slideTo: 80 },
}

function playExplosion(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime

  // Boom grave descendente (camada principal)
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(160, now)
  osc.frequency.exponentialRampToValueAtTime(28, now + 1.2)
  const gOsc = ctx.createGain()
  gOsc.gain.setValueAtTime(volume, now)
  gOsc.gain.exponentialRampToValueAtTime(0.0001, now + 1.4)

  // Sub grave para dar peso
  const sub = ctx.createOscillator()
  sub.type = 'sine'
  sub.frequency.setValueAtTime(90, now)
  sub.frequency.exponentialRampToValueAtTime(32, now + 1.1)
  const gSub = ctx.createGain()
  gSub.gain.setValueAtTime(volume * 0.9, now)
  gSub.gain.exponentialRampToValueAtTime(0.0001, now + 1.2)

  // Ruído branco que explode e vai sumindo (baque seco)
  const noise = ctx.createBufferSource()
  noise.buffer = getNoiseBuffer(ctx)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(4200, now)
  lp.frequency.exponentialRampToValueAtTime(180, now + 0.9)
  const gNoise = ctx.createGain()
  gNoise.gain.setValueAtTime(volume, now)
  gNoise.gain.exponentialRampToValueAtTime(0.0001, now + 1.0)

  osc.connect(gOsc).connect(ctx.destination)
  sub.connect(gSub).connect(ctx.destination)
  noise.connect(lp).connect(gNoise).connect(ctx.destination)
  osc.start(now)
  sub.start(now)
  noise.start(now)
  osc.stop(now + 1.5)
  sub.stop(now + 1.3)
  noise.stop(now + 1.1)
}

let context: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!context) context = new Ctor()
  return context
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer
  const length = Math.floor(ctx.sampleRate * 2)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = last * 3.5
  }
  noiseBuffer = buffer
  return buffer
}

function playTone(
  ctx: AudioContext,
  { freq, duration, type, slideTo }: SoundConfig,
  when: number,
  volume: number,
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, when)
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), when + duration)
  }
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(when)
  osc.stop(when + duration + 0.02)
}

/**
 * Toca um efeito sonoro. Retorna imediatamente; é seguro chamar antes
 * de qualquer interação do usuário (o contexto é criado sob demanda).
 */
export function playSound(id: SoundId, volume = 0.6): void {
  const ctx = getContext()
  if (!ctx) return

  if (ctx.state === 'suspended') {
    void ctx.resume()
  }

  if (id === 'explosion') {
    playExplosion(ctx, volume)
    return
  }

  const config = SOUNDS[id]
  const now = ctx.currentTime + 0.01
  const entries = Array.isArray(config) ? config : [config]
  entries.forEach((entry, i) => {
    playTone(ctx, entry, now + i * 0.09, volume)
  })
}

export type AmbientSoundId = 'fuse' | 'tremble'

export interface AmbientSound {
  /** Ajusta o volume do loop contínuo. */
  setVolume(volume: number): void
  /** Para o som com fade suave. */
  stop(fadeTime?: number): void
}

/**
 * Inicia um som ambiente contínuo (loop). Retorna um handle com
 * `setVolume` e `stop`; o loop é criado sob demanda pelo Web Audio API.
 */
export function playAmbient(id: AmbientSoundId, volume = 0.5): AmbientSound | null {
  const ctx = getContext()
  if (!ctx) return null
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }

  const now = ctx.currentTime
  const out = ctx.createGain()
  out.gain.setValueAtTime(volume, now)
  out.connect(ctx.destination)

  if (id === 'fuse') {
    // Crackle/hiss de pavio queimando: noise "marrom" filtrado
    // por banda (~2.8kHz) + camada grave, com LFO de oscilação.
    const src = ctx.createBufferSource()
    src.buffer = getNoiseBuffer(ctx)
    src.loop = true

    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2800
    bp.Q.value = 0.9

    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 900

    const amp = ctx.createGain()
    amp.gain.value = 1

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 9
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.3
    lfo.connect(lfoGain)
    lfoGain.connect(amp.gain)

    src.connect(bp)
    src.connect(lp)
    bp.connect(amp)
    lp.connect(amp)
    amp.connect(out)
    src.start()
    lfo.start()

    let stopped = false
    return {
      setVolume(v: number) {
        if (!stopped) out.gain.setTargetAtTime(v, ctx.currentTime, 0.05)
      },
      stop(fade = 0.4) {
        stopped = true
        const t = ctx.currentTime
        out.gain.setTargetAtTime(0.0001, t, fade / 3)
        const end = t + fade + 0.1
        src.stop(end)
        lfo.stop(end)
        window.setTimeout(() => {
          try {
            src.disconnect()
            bp.disconnect()
            lp.disconnect()
            amp.disconnect()
            lfo.disconnect()
            lfoGain.disconnect()
            out.disconnect()
          } catch {
            /* já desconectado */
          }
        }, (fade + 0.3) * 1000)
      },
    }
  }

  if (id === 'tremble') {
    // Rumble grave: dois osciladores (48Hz + 96Hz) com leve batimento,
    // suavizados por lowpass — cresce com o volume.
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.value = 48

    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.value = 96.5
    const g2 = ctx.createGain()
    g2.gain.value = 0.5

    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 260

    osc1.connect(lp)
    osc2.connect(g2)
    g2.connect(lp)
    lp.connect(out)
    osc1.start()
    osc2.start()

    let stopped = false
    return {
      setVolume(v: number) {
        if (!stopped) out.gain.setTargetAtTime(v, ctx.currentTime, 0.08)
      },
      stop(fade = 0.2) {
        stopped = true
        const t = ctx.currentTime
        out.gain.setTargetAtTime(0.0001, t, fade / 3)
        const end = t + fade + 0.1
        osc1.stop(end)
        osc2.stop(end)
        window.setTimeout(() => {
          try {
            osc1.disconnect()
            osc2.disconnect()
            g2.disconnect()
            lp.disconnect()
            out.disconnect()
          } catch {
            /* já desconectado */
          }
        }, (fade + 0.3) * 1000)
      },
    }
  }

  return null
}
