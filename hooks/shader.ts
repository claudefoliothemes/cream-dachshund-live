// PRIVATE: this theme is not part of the public themes repo. It goes out in its own repo, on the
// community list, under Paul's name.
// Cream Dachshund Live. A cream long-haired dachshund puppy lying on a wooden dock by a lake on a
// bright afternoon, in pixel art: chin on its paws, long feathery ears, dark eyes, a black nose,
// and a teal collar. It blinks, its ears lift in the breeze, and its tail sweeps the boards. Behind
// it the lake sparkles, a duck leads three ducklings past, a little sailboat crosses under the far
// shore, clouds drift, and a blue butterfly flutters about. The puppy's eyes follow a pointer, and
// so does the butterfly; a press makes the puppy perk up with its tongue out, wag hard, and send
// up hearts.
// One buffer and a picture. "lake" is everything that holds still, drawn once on a grid 160 rows
// tall and kept. The picture reads it where it stands, which costs almost nothing, and adds what
// moves.
import { abs, buffer, clamp, floor, fract, max, min, mix, picture, pointers, shader, sin, size, time, vec2, vec4 } from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// A well-mixed number from 0 to 1 for a pair of whole numbers, with no trigonometry.
const hash = (x: number, y: number) => {
  const a = fract(x * 0.1031)
  const b = fract(y * 0.1031)
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33)
  return fract((a + b + 2 * d) * (a + d))
}

// The scene is this many squares tall. The dock comes up to DOCK, the far shore stands on SHORE,
// and the puppy lies with its paws on REST.
const ROWS = 160
const DOCK = 42
const SHORE = 98
const REST = 25
// Where things are, as shares of the window's width: beside the chat, not behind it.
const PUP_AT = 0.8
const POST_AT = 0.2

const lake: Buffer = buffer({ scale: 1, once: true, filter: 'nearest' }, (p): vec4 => {
  const px = size.y / ROWS
  const gx = floor((p.uv.x * size.x) / px)
  const gy = floor((p.uv.y * size.y) / px)
  const cols = size.x / px

  let r = 0
  let g = 0
  let b = 0
  const put = (on: boolean, cr: number, cg: number, cb: number) => {
    r = on ? cr : r
    g = on ? cg : g
    b = on ? cb : b
  }
  const box = (x0: number, y0: number, x1: number, y1: number) => gx >= x0 && gx < x1 && gy >= y0 && gy < y1

  // The sky, paler toward the water, in bands as pixel skies are.
  const high = floor(clamp((gy - SHORE) / (ROWS - SHORE), 0, 1) * 7) / 7
  r = mix(0.8, 0.36, high)
  g = mix(0.92, 0.66, high)
  b = mix(0.99, 0.94, high)

  // The far shore: two rows of wooded hills, the nearer one darker.
  const far = SHORE + 9 + floor(4 * sin(gx / 31 + 1) + 2 * sin(gx / 11))
  put(gy < far, 0.42, 0.62, 0.6)
  const near = SHORE + 4 + floor(3 * sin(gx / 19 + 4) + 2 * sin(gx / 7 + 2) + 1.5 * hash(floor(gx / 2), 3))
  put(gy < near, 0.2, 0.44, 0.36)
  put(gy < near && gy >= near - 1, 0.3, 0.55, 0.42)

  // The lake: lighter far off, deeper blue close by, with the shore mirrored darkly along its far
  // edge and short pale streaks where the surface catches the light.
  const deep = floor(clamp((SHORE - gy) / (SHORE - DOCK), 0, 1) * 6) / 6
  put(gy < SHORE, mix(0.5, 0.16, deep), mix(0.76, 0.44, deep), mix(0.93, 0.76, deep))
  put(gy < SHORE && gy >= SHORE - 5 + floor(2 * hash(floor(gx / 3), 9)), 0.24, 0.48, 0.52)
  put(gy < SHORE - 6 && gy >= DOCK && fract(gy / 4) < 0.26 && hash(floor(gx / 8) + floor(gy / 4) * 3, gy) > 0.62, mix(0.66, 0.3, deep), mix(0.86, 0.58, deep), mix(0.98, 0.86, deep))

  // The dock: weathered boards running across, each its own shade, with seams, joints, and grain.
  const board = floor((DOCK - gy) / 9)
  const shade = 0.9 + 0.2 * hash(board + 2, 17)
  put(gy < DOCK, 0.56 * shade, 0.47 * shade, 0.4 * shade)
  put(gy < DOCK && hash(floor(gx / 6) + board * 7, gy) > 0.86, 0.48 * shade, 0.4 * shade, 0.34 * shade)
  put(gy < DOCK && (fract((DOCK - gy) / 9) < 0.12 || fract((gx + board * 37) / 64) < 0.016), 0.27, 0.22, 0.2)
  put(gy < DOCK && gy >= DOCK - 1, 0.74, 0.65, 0.55)
  put(gy < DOCK && fract((DOCK - gy) / 9) > 0.44 && fract((DOCK - gy) / 9) < 0.56 && fract((gx + board * 37) / 64) > 0.03 && fract((gx + board * 37) / 64) < 0.05, 0.3, 0.26, 0.26)

  // A mooring post with a cap and a turn of rope.
  const post = floor(cols * POST_AT)
  put(box(post - 4, DOCK - 14, post + 4, DOCK + 24), 0.4, 0.3, 0.24)
  put(box(post - 4, DOCK - 14, post - 2, DOCK + 24), 0.5, 0.4, 0.32)
  put(box(post + 2, DOCK - 14, post + 4, DOCK + 24), 0.3, 0.22, 0.18)
  put(box(post - 5, DOCK + 22, post + 5, DOCK + 26), 0.62, 0.52, 0.42)
  put(box(post - 5, DOCK + 8, post + 5, DOCK + 13) && fract((gx + gy) / 3) < 0.67, 0.86, 0.8, 0.66)
  put(box(post - 5, DOCK + 8, post + 5, DOCK + 13) && fract((gx + gy) / 3) >= 0.67, 0.66, 0.58, 0.44)

  return vec4(r, g, b, 1)
})

const afternoon = picture(p => {
  const px = size.y / ROWS
  const gx = floor(p.point.x / px)
  const gy = floor(p.point.y / px)
  const cols = size.x / px
  const pup = floor(cols * PUP_AT)

  const still = lake.sample(vec2(p.point.x / size.x, p.point.y / size.y))
  let r = still.x
  let g = still.y
  let b = still.z
  const put = (on: boolean, cr: number, cg: number, cb: number) => {
    r = on ? cr : r
    g = on ? cg : g
    b = on ? cb : b
  }
  const box = (x0: number, y0: number, x1: number, y1: number) => gx >= x0 && gx < x1 && gy >= y0 && gy < y1

  // What the pointers do: the puppy and the butterfly follow the nearest one, and a press makes
  // the puppy perk up and sends hearts up.
  let lead = 0
  let leadX = 0
  let leadY = 0
  let cheer = 0
  let since = 9
  for (const finger of pointers) {
    const here = clamp(finger.age / 0.4, 0, 1) * (1 - clamp(finger.gone / 1, 0, 1))
    leadX = here > lead ? finger.at.x / px : leadX
    leadY = here > lead ? finger.at.y / px : leadY
    lead = max(lead, here)
    cheer = max(cheer, finger.down * max(1 - finger.age / 1.6, 0))
    since = finger.down > 0.5 ? min(since, finger.age) : since
  }
  // Three hearts, each rising a little to one side of the last.
  let isHeart = false
  for (const k of [0, 1, 2]) {
    const up = since * 26 - k * 8
    const ax = abs(gx - pup - (k - 1) * 12 - floor(3 * sin(since * 5 + k * 2)) + 0.5)
    const ay = floor((gy - REST - 66 - floor(up)) / 2)
    isHeart = isHeart || (up > 0 && since < 1.5 && ((ay >= 1 && ay < 3 && ax < 5 && ax > 1) || (ay === 0 && ax < 5) || (ay === -1 && ax < 3) || (ay === -2 && ax < 1.2)))
  }

  // Clouds drifting, each three puffs with a shaded foot.
  for (const k of [0, 1, 2]) {
    const cx = (cols + 80) * fract(time * 0.0035 * (1 + k * 0.35) + k * 0.37 + 0.12) - 40
    const cy = 128 + k * 9 - (k > 1 ? 14 : 0)
    const dx = gx - cx
    const dy = gy - cy
    const puff = (dx * dx) / 240 + (dy * dy) / 22 < 1 || ((dx + 7) * (dx + 7)) / 60 + ((dy - 4) * (dy - 4)) / 26 < 1 || ((dx - 6) * (dx - 6)) / 80 + ((dy - 3) * (dy - 3)) / 20 < 1
    put(puff && dy > -5, 0.97, 0.98, 1)
    put(puff && dy > -5 && dy < -2, 0.84, 0.9, 0.98)
  }

  // The lake sparkles, more toward the far side.
  const glint = hash(floor(gx / 2) + 5, gy + 3)
  const isGlint = gy >= DOCK && gy < SHORE - 6 && glint > 0.985 - 0.012 * ((gy - DOCK) / (SHORE - DOCK)) && sin(time * (1.5 + 4 * fract(glint * 71)) + glint * 600) > 0.55
  put(isGlint, 1, 1, 0.96)

  // A little sailboat under the far shore.
  const boat = floor((cols + 30) * fract(time * 0.0026 + 0.55)) - 15
  const sail = gy - SHORE + 5
  put(sail >= 0 && sail < 2 && abs(gx - boat) < 4 - sail, 0.55, 0.3, 0.24)
  put(sail >= 2 && sail < 10 && gx - boat >= 0 && gx - boat < (10 - sail) * 0.6, 0.98, 0.98, 0.96)
  put(sail >= 2 && sail < 8 && boat - gx > 0 && boat - gx < (8 - sail) * 0.5, 0.9, 0.92, 0.95)

  // A duck and three ducklings in a line, each bobbing, each with a little wake.
  const leader = (cols + 60) * fract(time * 0.011 + 0.2) - 30
  for (const k of [0, 1, 2, 3]) {
    const big = k < 1 ? 1 : 0
    const dx = gx - floor(leader - k * 11 - (k > 0 ? 4 : 0))
    const dy = gy - 66 - floor(0.5 + 0.5 * sin(time * 2.4 + k * 1.7))
    put(dy === 0 && dx < -3 - big && dx > -10 - big * 3 && fract((dx + floor(time * 6)) / 3) < 0.5, 0.74, 0.9, 0.99)
    put(dy >= 0 && dy < 3 + big && dx >= -3 - big && dx < 3 + big, big > 0.5 ? 0.97 : 1, big > 0.5 ? 0.97 : 0.88, big > 0.5 ? 0.95 : 0.35)
    put(dy >= 2 + big && dy < 5 + big * 2 && dx >= 1 + big && dx < 4 + big * 2, big > 0.5 ? 0.97 : 1, big > 0.5 ? 0.97 : 0.88, big > 0.5 ? 0.95 : 0.35)
    put(dy === 3 + big && dx >= 4 + big * 2 && dx < 6 + big * 3, 0.98, 0.6, 0.16)
    put(dy === 3 + big * 2 && dx === 2 + big * 2, 0.1, 0.1, 0.14)
  }

  // The puppy. Its own grid has 0 across at the middle of its face and 0 up at its paws.
  const hx = floor((gx - pup) / 2)
  const hy = floor((gy - REST) / 2)
  // The body lies away to the left, so across is counted the other way for it.
  const bx2 = -hx
  const wagRate = cheer > 0.05 ? 16 : 4.5
  const wag = sin(time * wagRate)
  const lift = cheer > 0.05 ? 2 : 0
  const fy = hy - lift
  if (hx > -50 && hx < 24 && hy > -3 && hy < 34) {
    const oval = (cx: number, cy: number, rx: number, ry: number, x: number, y: number) => ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) < 1
    // Its shadow on the boards.
    const isShadow = oval(9, 0, 31, 3.2, bx2, hy)
    r = isShadow ? r * 0.72 : r
    g = isShadow ? g * 0.72 : g
    b = isShadow ? b * 0.76 : b
    // The tail, a plume that sweeps, and the long body behind the head with its fringe.
    put(oval(36, 9, 5, 3.4, bx2, hy), 0.945, 0.816, 0.588)
    put(oval(41 + 2 * wag, 12 + abs(wag), 5.5, 3.6, bx2, hy), 0.973, 0.878, 0.698)
    put(oval(42 + 2.4 * wag, 13 + abs(wag), 3, 2, bx2, hy), 0.99, 0.925, 0.79)
    const isBody = oval(18, 9.5, 20, 9.5, bx2, hy)
    put(isBody, 0.945, 0.816, 0.588)
    put(isBody && hy < 5, 0.875, 0.72, 0.47)
    put(isBody && hy > 14 && bx2 > 10, 0.973, 0.878, 0.698)
    put(hy >= 0 && hy < 3 && bx2 > 10 && bx2 < 34 && fract(hx / 2) < 0.5 && oval(20, 4, 15, 5, bx2, hy), 0.973, 0.878, 0.698)
    put(oval(31, 2, 5, 2.6, bx2, hy), 0.99, 0.925, 0.79)
    // The collar under the chin, and the front paws.
    put(hy >= 5 && hy < 8 && abs(hx) < 8, 0.25, 0.56, 0.64)
    put(hy === 6 && abs(hx) < 8 && fract((hx + 20) / 3) < 0.34, 0.8, 0.92, 0.93)
    for (const side of [-1, 1]) {
      const isPaw = oval(side * 6, 2, 4.8, 2.9, hx, hy)
      put(isPaw, 0.99, 0.925, 0.79)
      put(isPaw && hy < 2 && (hx === side * 6 - 2 || hx === side * 6 + 1), 0.85, 0.667, 0.4)
    }
    // The head, with a darker rim where it lies against the body.
    put(oval(0, 18, 13.2, 11.6, hx, fy) && bx2 > 4 && isBody, 0.85, 0.667, 0.4)
    const isHead = oval(0, 18, 12, 10.5, hx, fy)
    put(isHead, 0.945, 0.816, 0.588)
    put(oval(0, 25, 7, 3.5, hx, fy), 0.965, 0.86, 0.66)
    // The ears: long hair in strands, hanging past the chin, their tips lifting in the breeze.
    const breeze = fy < 12 ? floor(1.3 * sin(time * 1.6 + (hx > 0 ? 1.4 : 0)) + 0.5) : 0
    const ex = abs(hx - (hx > 0 ? breeze : -breeze))
    const isEar = oval(13.5, 13.5, 6.4, 12.5, ex, fy) && !(fy < 5 && fract((hx + hy) / 2) < 0.5)
    put(isEar, 0.973, 0.878, 0.698)
    put(isEar && fract((ex + floor(fy / 6)) / 4) < 0.25, 0.93, 0.8, 0.6)
    put(isEar && ex < 8.6 && fy > 6 && fy < 22, 0.85, 0.667, 0.4)
    // The muzzle, pale, with a black nose and a small mouth; the tongue comes out when it is glad.
    put(oval(0, 12, 7, 5.6, hx, fy), 0.99, 0.925, 0.79)
    put(fy >= 13 && fy < 16 && hx >= -2 && hx < 2 && !(fy === 13 && (hx === -2 || hx === 1)), 0.13, 0.1, 0.09)
    put(fy === 15 && hx === -1, 0.5, 0.46, 0.44)
    put((fy === 11 && (hx === -1 || hx === 0)) || (fy === 10 && (hx === -3 || hx === -2 || hx === 1 || hx === 2)) || (fy === 12 && (hx === -1 || hx === 0)), 0.3, 0.2, 0.16)
    const pant = cheer > 0.05 || fract(time / 9) > 0.8
    put(pant && fy >= 6 && fy < 10 && hx >= -1 && hx < 1, 1, 0.5, 0.58)
    put(pant && fy === 6 && hx >= -1 && hx < 1, 0.92, 0.38, 0.48)
    // The eyes: dark, with a white shine that turns toward the pointer, and a blink now and then.
    const look = lead > 0.3 ? clamp(floor((leadX - pup) / 40 + 0.5), -1, 1) : 0
    const blink = fract(time / 4.3) < 0.035 && cheer < 0.05
    for (const side of [-1, 1]) {
      const eye = side < 0 ? -6 : 4
      put(!blink && fy >= 18 && fy < 22 && hx >= eye && hx < eye + 3 && !(fy === 21 && hx === eye + (side < 0 ? 0 : 2)), 0.13, 0.1, 0.09)
      put(!blink && fy === 20 && hx === eye + 1 + look, 1, 1, 1)
      put(blink && fy === 19 && hx >= eye && hx < eye + 3, 0.3, 0.2, 0.16)
      put(fy === 23 && hx >= eye && hx < eye + 2, 0.99, 0.925, 0.79)
    }
  }

  // A blue butterfly: it wanders over the dock, and goes after a pointer when there is one.
  const flyX = mix(pup - 70 + 22 * sin(time * 0.55), leadX + 5 * sin(time * 2.1), lead * 0.85)
  const flyY = mix(84 + 9 * sin(time * 0.83) + 2 * sin(time * 3.1), leadY + 4 * sin(time * 2.7), lead * 0.85)
  const bx = abs(gx - floor(flyX) + 0.5)
  const by = gy - floor(flyY)
  const open = fract(time * 5) < 0.5 ? 3.6 : 2.2
  put(bx < open && bx > 0.6 && by >= -2 && by < 3 && bx + abs(by) * 0.5 < open, 0.35, 0.62, 1)
  put(bx < open - 1.4 && bx > 0.6 && by >= 0 && by < 2, 0.75, 0.9, 1)
  put(bx < 0.6 && by >= -2 && by < 3, 0.12, 0.12, 0.2)
  put(isHeart, 1, 0.36, 0.5)

  // The corners fall away a little.
  const ex2 = p.point.x / size.x - 0.5
  const ey2 = p.point.y / size.y - 0.5
  const frame = 1 - 0.42 * (ex2 * ex2 + ey2 * ey2)
  return vec4(min(r, 1) * frame, min(g, 1) * frame, min(b, 1) * frame, 1)
})

export default shader({ fps: 30, passes: [lake, afternoon] })
