import type { ElementConstructor, EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

const SCENE_NAME = 'cream-dachshund-live'

const { theme, problems } = makeColors({
  label: 'Cream Dachshund Live',
  only: 'dark',
  roles: { accent: '#f1c56e', danger: '#ff6b7a', success: '#6fdcb0', warning: '#ffd06b', pro: '#8cc4ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f1c2f',
        'surface-1': '#14233a',
        'surface-2': '#192a44',
        'surface-3': '#1f324f',
        'text-primary': '#f6f3ea',
        'text-secondary': '#d3d8e2',
        'text-muted': '#9aa8bc',
      },
    },
  },
})

// On Windows the backdrop shows only with Settings > Personalization > Colors > Transparency
// effects on (anthropics/claude-code#109853). No blur on the glass: blurring a moving backdrop
// costs CPU on every change underneath.
const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#0d1a2c', opacity: 0.42 } },
}

// The theme's sound. It is numbers, never a recording: the desktop app makes it from these layers
// of tones and noise once the person turns theme sound on with the speaker in the title bar.
// Typed off ThemeSetArgs, so the numbers are checked wherever this Claude Code knows sound.
type Sound = ThemeSetArgs extends { sound?: infer Known } ? NonNullable<Known> : object
const SOUND: Sound = { ambience: { reverb: 0.5, layers: [{ wave: 'pink', drone: true, gain: 0.22, filter: { type: 'bandpass', hz: 320, to: 760 }, tremolo: { hz: 0.22, depth: 0.7 } }, { wave: 'pink', scatter: 0.35, attack: 0.02, release: 0.3, gain: 0.07, filter: { type: 'bandpass', hz: 700, to: 1500 } }, { wave: 'square', notes: ['A4', 'G4'], scatter: 0.03, glide: -2, attack: 0.01, release: 0.09, gain: 0.012 }, { wave: 'sine', notes: ['G5', 'B5', 'D6', 'E6', 'D6', 'B5'], scatter: 0.03, attack: 0.006, release: 1.2, gain: 0.045 }] }, cues: { click: { reverb: 0.3, layers: [{ wave: 'sine', notes: ['G5', 'B5', 'D6', 'G6'], step: 0.05, attack: 0.003, release: 0.4, gain: 0.14 }] }, send: { reverb: 0.4, layers: [{ wave: 'sine', notes: ['D6', 'G6'], step: 0.07, attack: 0.003, release: 0.35, gain: 0.14 }] }, done: { reverb: 0.6, layers: [{ wave: 'sine', notes: ['G5', 'B5', 'D6', 'G6'], step: 0.11, attack: 0.004, release: 1.4, gain: 0.13 }] }, ask: { reverb: 0.5, layers: [{ wave: 'sine', notes: ['B5', 'E6'], step: 0.18, attack: 0.004, release: 0.8, gain: 0.14 }] }, error: { reverb: 0.3, layers: [{ wave: 'sine', notes: ['G4'], glide: -5, attack: 0.01, release: 0.5, gain: 0.24 }] } } }
// Set once a Claude Code from before theme sound has refused it.
let isSoundRefused = false

// The theme stands for the session; re-send it when a client attaches so one that joined late gets it.
async function applyLook($: EngineInterface): Promise<void> {
  let set: Awaited<ReturnType<EngineInterface['theme']['set']>> | undefined
  if (!isSoundRefused) {
    try {
      set = await $.theme.set({ ...LOOK, sound: SOUND } as ThemeSetArgs)
    } catch {
      isSoundRefused = true
    }
  }
  set ??= await $.theme.set(LOOK)

  $.ui.status(set.isDrawn ? undefined : set.reason)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await applyLook($)

    return next(e)
  })

  on('session.attach', async ($, e, next) => {
    const result = await next(e)

    await applyLook($)

    return result
  })

  // Drawn once, as a plain image (cheaper than isInteractive's frame); the scene's own CSS moves it.
  // Never redraw it on a timer: each redraw blanks the backdrop and slows the app.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE_NAME) {
      return next(e)
    }
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const still = <Svg source={SCENE} alt="A pixel-art cream long-haired dachshund puppy with big feathery ears and a teal collar lying on a wooden dock in front of a sparkling blue lake, with ducklings, a sailboat, green hills, and white clouds" />
    // A shader (./shader.ts) draws the scene live on the GPU and answers the pointer. A Claude Code
    // from before shaders gives no Shader, and the Svg is then the whole scene; the app also falls
    // back to it under Reduce Motion or on a weak GPU, so it is a finished picture by itself.
    // The engine finds the file by reading this source: the element must be named Shader and the
    // path written out as a string.
    const { Shader } = $.ui.resolve(e) as unknown as { Shader?: ElementConstructor<{ module: string }> }

    return Shader === undefined ? still : <Shader module="./shader.ts">{still}</Shader>
  })
}
