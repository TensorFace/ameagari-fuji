import * as T from 'three'

export function randomSequence(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

function canvas(width, height, alpha = false) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  return el.getContext('2d', { alpha })
}
function texture(c, repeats = false) {
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  if (repeats) map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
function gradient(c, x0, y0, x1, y1, ...stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1)
  stops.forEach(([n, col]) => g.addColorStop(n, col))
  return g
}
function text(
  c,
  label,
  x,
  y,
  size,
  fill,
  maxWidth,
  weight = 800,
  align = 'center',
  family = 'Arial, "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'
) {
  c.fillStyle = fill
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font = weight + ' ' + size + 'px ' + family
  c.fillText(label, x, y, maxWidth)
}
function ellipse(c, x, y, w, h, fill, tilt = 0) {
  c.fillStyle = fill
  c.beginPath()
  c.ellipse(x, y, w, h, tilt, 0, Math.PI * 2)
  c.fill()
}
function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
}
function polygon(c, fill, ...p) {
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) {
    if (!i) c.moveTo(p[i], p[i + 1])
    else c.lineTo(p[i], p[i + 1])
  }
  c.closePath()
  c.fillStyle = fill
  c.fill()
}
const navy = '#0c3b81'
const vivid = '#0754c4'
const teal = '#00ab88'
const red = '#de332b'
const milk = '#fffbf3'
function wordmark(c, x, y, width, height) {
  const glyphs = {
    A: 'M0 100L32 0H60L92 100H68L62 79H30L24 100ZM36 59H56L46 23Z',
    O: 'M26 0H62Q88 0 88 26V74Q88 100 62 100H26Q0 100 0 74V26Q0 0 26 0ZM33 21Q24 21 24 31V69Q24 79 33 79H55Q64 79 64 69V31Q64 21 55 21Z',
    B: 'M0 0H58Q82 0 82 24V32Q82 43 72 48Q86 52 86 67V74Q86 100 58 100H0ZM23 19V39H50Q59 39 59 32V26Q59 19 50 19ZM23 58V81H51Q62 81 62 72V67Q62 58 51 58Z',
    M: 'M0 100V0H30L50 50L70 0H100V100H78V36L58 83H42L22 36V100Z',
    R: 'M0 100V0H57Q86 0 86 27V39Q86 57 69 62L91 100H64L45 66H24V100ZM24 20V46H53Q62 46 62 37V29Q62 20 53 20Z',
    T: 'M0 0H86V21H55V100H31V21H0Z',
  }
  const offsets = [0, 97, 193, 284, 421, 526, 623, 713]
  c.save()
  c.translate(x, y)
  c.scale(width / 799, height / 100)
  c.fillStyle = '#001b59'
  c.strokeStyle = '#001447'
  c.lineWidth = 2.2
  c.lineJoin = 'round'
  for (const [i, letter] of [...'AOBAMART'].entries()) {
    c.save()
    c.translate(offsets[i], 0)
    const path = new Path2D(glyphs[letter])
    c.fill(path, 'evenodd')
    c.stroke(path)
    c.restore()
  }
  c.restore()
}
function logo(c, x, y, size) {
  c.save()
  c.translate(x, y)
  c.scale(size / 100, size / 100)
  ellipse(c, 78, 24, 16, 16, '#d51a0d')
  polygon(c, '#03408c', 0, 88, 42, 17, 55, 17, 45, 38, 53, 34, 65, 42, 59, 28, 98, 88, 73, 88, 48, 55, 25, 88)
  polygon(c, '#008a69', 31, 88, 48, 65, 66, 88)
  c.restore()
}
export function fascia(width = 2.7, height = 1.3) {
  const aspect = width / height
  const w = Math.min(2048, Math.round(768 * aspect))
  const h = Math.round(w / aspect)
  const c = canvas(w, h)
  const bg = gradient(
    c,
    0,
    0,
    0,
    h,
    [0, '#9cb6d3'],
    [0.045, '#cddef1'],
    [0.2, '#f7fcff'],
    [0.5, '#fffefe'],
    [0.74, '#f5fbff'],
    [0.95, '#bfd4eb'],
    [1, '#849ebd']
  )
  rect(c, 0, 0, w, h, bg)
  if (aspect > 3) {
    const mark = Math.min(0.91 * h, w * 0.19)
    logo(c, 0.035 * w, 0.47 * h - mark * 0.5, mark)
    wordmark(c, 0.231 * w, 0.199 * h, w * 0.737, h * 0.571)
    rect(c, 0, h * 0.867, w, h * 0.066, '#008989')
  } else {
    const size = Math.min(h * 0.46, w * 0.56)
    logo(c, 0.5 * w - size * 0.5, 0.3 * h - size * 0.5, size)
    rect(c, 0, h * 0.05, Math.max(0, (w - size * 1.18) * 0.5), h * 0.047, vivid)
    rect(c, w * 0.5 + size * 0.59, h * 0.05, w, h * 0.047, vivid)
    wordmark(c, w * 0.051, h * 0.54, w * 0.898, Math.min(0.188 * h, 0.15 * w))
    text(c, 'ア オ バ マ ー ト', w * 0.5, h * 0.81, Math.min(w * 0.085, h * 0.1), '#031847', w * 0.7, 900)
    rect(c, 0, h * 0.902, w, h * 0.045, teal)
    rect(c, 0, h * 0.952, w, h * 0.048, vivid)
  }
  rect(
    c,
    0,
    0,
    w,
    h,
    gradient(c, 0, 0, w, 0, [0, '#123a5a3b'], [0.025, '#00345200'], [0.955, '#12345000'], [1, '#0a456638'])
  )
  return texture(c)
}

export function lightbox() {
  const c = canvas(1024, 512)
  rect(
    c,
    0,
    0,
    1024,
    512,
    gradient(
      c,
      0,
      0,
      0,
      512,
      [0, '#8599ae'],
      [0.04, '#c7ddf3'],
      [0.14, '#edf6ff'],
      [0.19, '#f7faff'],
      [0.27, '#d4f0ff'],
      [0.74, '#e0f4ff'],
      [0.81, '#ffffff'],
      [0.87, '#edf8ff'],
      [0.93, '#ccdfeb'],
      [1, '#899eaf']
    )
  )
  rect(
    c,
    0,
    101,
    1024,
    265,
    gradient(
      c,
      0,
      101,
      0,
      366,
      [0, '#001d6a'],
      [0.03, '#003a99'],
      [0.25, '#0045b4'],
      [0.55, '#004ac3'],
      [0.84, '#0042b8'],
      [1, '#002d84']
    )
  )
  rect(c, 0, 444, 1024, 34, gradient(c, 0, 444, 0, 478, [0, '#006667'], [0.35, '#008e79'], [1, '#006a5c']))
  rect(
    c,
    0,
    0,
    1024,
    512,
    gradient(
      c,
      0,
      0,
      1024,
      0,
      [0, '#00091544'],
      [0.045, '#0a16250f'],
      [0.18, '#1a385300'],
      [0.78, '#1a385300'],
      [0.962, '#091c2910'],
      [1, '#1229374e']
    )
  )
  return texture(c)
}

function coffee(c, x, y, scale, rng) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  ellipse(c, 4, 54, 82, 15, '#1107034a')
  ellipse(c, 63, 3, 28, 33, '#bca992')
  ellipse(c, 63, 3, 19, 22, '#5c3726')
  const porcelain = gradient(
    c,
    -64,
    0,
    64,
    0,
    [0, '#66514a'],
    [0.14, '#dbcbb2'],
    [0.37, '#fffaf0'],
    [0.56, '#f2e7d5'],
    [0.85, '#b3a697'],
    [1, '#654c39']
  )
  c.beginPath()
  c.moveTo(-64, -30)
  c.bezierCurveTo(-62, 41, -43, 54, 0, 54)
  c.bezierCurveTo(43, 54, 62, 41, 64, -30)
  c.fillStyle = porcelain
  c.fill()
  ellipse(c, 0, -30, 64, 22, '#fff9f0')
  ellipse(c, 0, -30, 60, 19, '#c58547')
  ellipse(c, 1, -29, 54, 16, gradient(c, 0, -45, 0, -13, [0, '#1c0f06'], [0.7, '#4d260e'], [1, '#a36129']))
  for (let i = 0; i < 145; i++) {
    const a = rng() * 6.28,
      r = 0.86 + rng() * 0.13
    ellipse(
      c,
      58 * r * Math.sin(a),
      -30 + 18 * r * Math.cos(a),
      0.4 + rng(),
      0.3 + rng() * 0.55,
      i % 3 ? '#f8ce82a0' : '#784522'
    )
  }
  text(c, 'AOBA', 0, 8, 15, '#533625', 65, 900, 'center', 'Georgia,serif')
  text(c, 'C O F F E E', 0, 21, 7, '#877665', 65, 600)
  c.restore()
}
function rice(c, x, y, scale, rng) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  ellipse(c, 3, 49, 78, 14, '#160c0644')
  c.beginPath()
  c.moveTo(-16, -46)
  c.quadraticCurveTo(0, -64, 15, -48)
  c.bezierCurveTo(22, -44, 65, 13, 68, 28)
  c.quadraticCurveTo(73, 49, 52, 53)
  c.lineTo(-54, 53)
  c.quadraticCurveTo(-78, 49, -68, 27)
  c.quadraticCurveTo(-58, 4, -16, -46)
  c.fillStyle = gradient(c, -15, -52, 18, 55, [0, '#fffdf9'], [0.5, '#eeeae1'], [1, '#bda99b'])
  c.fill()
  c.clip()
  for (let j = 0; j < 450; ++j) {
    ellipse(
      c,
      146 * (rng() - 0.5),
      112 * (rng() - 0.5),
      3 + rng() * 3,
      2 + rng() * 0.8,
      j % 4 ? '#fffffea3' : '#b7a69147',
      rng() * 3.14
    )
  }
  rect(
    c,
    -26,
    -8,
    52,
    64,
    gradient(c, -26, 0, 26, 0, [0, '#15201d'], [0.28, '#3f493b'], [0.6, '#111917'], [1, '#101c1b'])
  )
  for (let j = 0; j < 95; ++j) {
    rect(c, 49 * (rng() - 0.5), 62 * rng() - 8, 1 + rng() * 3, 0.4 + rng(), '#8991744a')
  }
  c.restore()
}
function strawberry(c, x, y, scale, rng) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  ellipse(c, 0, 27, 79, 23, '#e2a48738')
  ellipse(c, 0, 18, 72, 36, '#e9cdae')
  ellipse(
    c,
    0,
    11,
    71,
    35,
    gradient(c, 0, -20, 0, 46, [0, '#edcab3'], [0.34, '#fffdf7'], [0.61, '#fff8e3'], [1, '#e8c9af'])
  )
  for (const [cx, cy, size, a] of [
    [-36, 2, 0.65, -0.45],
    [37, -6, 0.76, 0.52],
    [1, -11, 1, -0.2],
  ]) {
    c.save()
    c.translate(cx, cy)
    c.rotate(a)
    c.scale(size, size)
    const g = c.createRadialGradient(-8, -12, 3, 0, 0, 36)
    g.addColorStop(0, '#ffba8f')
    g.addColorStop(0.38, '#ee3925')
    g.addColorStop(0.88, '#a40b1f')
    g.addColorStop(1, '#6c101f')
    ellipse(c, 0, 0, 23, 30, g)
    for (let k = 0; k < 55; k++) {
      const p = (rng() - 0.5) * 44,
        q = (rng() - 0.5) * 56
      if (p * p + q * q * 0.54 < 418) ellipse(c, p, q, 0.65, 1.3, '#fbb777a6')
    }
    polygon(c, '#4f7834', -25, -23, -7, -24, -14, -37, 0, -29, 10, -39, 9, -26, 24, -25, 5, -20, 2, -12)
    c.restore()
  }
  c.restore()
}
function potato(c, x, y, scale, rng) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  for (let i = 0; i < 8; ++i) {
    c.save()
    c.translate((rng() - 0.5) * 105, (rng() - 0.5) * 62)
    c.rotate((rng() - 0.5) * 2.3)
    ellipse(c, 1, 5, 31, 20, '#8241139b')
    ellipse(c, 0, 0, 31, 20, gradient(c, 0, -20, 0, 20, [0, '#c9772b'], [0.43, '#fff099'], [1, '#eea031']))
    for (let j = 0; j < 28; ++j) ellipse(c, 42 * (rng() - 0.5), 25 * (rng() - 0.5), 1, 0.65, '#a4642380')
    c.restore()
  }
  c.restore()
}
function cacao(c, x, y, scale, rng) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.rotate(-0.24)
  for (let i = 0; i < 2; i++) {
    c.rotate(i * 0.73)
    c.translate(-26 + i * 54, i * 5)
    rect(c, -36, -27, 72, 64, '#482517')
    for (let k = 0; k < 4; k++) {
      const px = -35 + (k % 2) * 35,
        py = -28 + Math.floor(k / 2) * 29
      rect(
        c,
        px,
        py,
        33,
        27,
        gradient(
          c,
          px,
          py,
          px + 30,
          py + 20,
          [0, '#e9b683'],
          [0.1, '#ae653a'],
          [0.84, '#75341e'],
          [1, '#4c230d']
        )
      )
      rect(c, px + 3, py + 3, 26, 21, gradient(c, px, py, px + 28, py + 19, [0, '#97532f'], [1, '#77391d']))
      text(c, 'AOBA', px + 16, py + 15, 7, '#572814', 22)
    }
  }
  c.restore()
}
function sweets(c, x, y, scale, rng, shade) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  for (const [px, py] of [
    [-34, 6],
    [34, 7],
    [0, -14],
  ]) {
    const g = c.createRadialGradient(px - 9, py - 11, 2, px, py, 33)
    g.addColorStop(0, '#fff6e8')
    g.addColorStop(0.7, shade)
    g.addColorStop(1, '#a16d5a')
    ellipse(c, px + 1, py + 18, 36, 14, '#321e0a55')
    ellipse(c, px, py, 33, 25, g)
    for (let i = 0; i < 32; i++) ellipse(c, px + rng() * 42 - 21, py + rng() * 26 - 13, 0.62, 0.37, '#ffffec92')
  }
  c.restore()
}
function noodles(c, x, y, scale, rng, shade) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  ellipse(c, 1, 21, 58, 20, '#260b014b')
  ellipse(c, 0, 2, 65, 36, gradient(c, 0, 0, 10, 36, [0, '#e7cc9a'], [0.3, '#c02d21'], [1, '#72201e']))
  ellipse(c, 0, -7, 66, 33, '#fff9dc')
  ellipse(c, 0, -7, 60, 28, shade)
  c.save()
  c.clip()
  for (let i = 0; i < 68; i++) {
    const dx = 110 * rng() - 55,
      dy = 46 * rng() - 23
    c.strokeStyle = i % 4 ? '#ffe692' : '#b96623'
    c.lineWidth = 1.6
    c.beginPath()
    c.moveTo(dx - 10, dy)
    c.bezierCurveTo(dx - 2, dy - 10, dx + 2, dy + 6, dx + 15, dy - 6)
    c.stroke()
  }
  c.restore()
  ellipse(c, -25, -11, 17, 13, '#fff9c4', 0.45)
  ellipse(c, -25, -11, 9, 8, '#ef9029', 0.45)
  for (let k = 0; k < 16; k++)
    ellipse(c, 18 + rng() * 24, -13 + 19 * (rng() - 0.5), 4.5, 2.0, k % 2 ? '#609533' : '#2d652c', rng() * 3)
  c.restore()
}
function packIllustration(c, id, rng) {
  const args = [c, 65, 105, 0.68, rng]
  if ([20, 29, 31, 48, 53].includes(id)) cacao(...args)
  else if ([33, 34, 35, 40, 41, 42, 43, 62].includes(id)) noodles(...args, id % 2 ? '#c05225' : '#aa7332')
  else if ([21, 23, 26, 28, 36, 37, 49, 51, 54, 56, 59, 61].includes(id))
    sweets(...args, id % 2 ? '#f7e4c3' : '#f5bea1')
  else if ([22, 27, 46, 52].includes(id)) strawberry(...args)
  else if ([38, 39].includes(id)) rice(...args)
  else if ([25, 30, 50, 55].includes(id)) coffee(...args)
  else potato(...args)
}
const packageNames = [
  '天然水',
  '緑茶',
  'ほうじ茶',
  '深蒸し茶',
  '麦茶',
  'レモン',
  '炭酸水',
  'MILK',
  '甘い桃',
  'APPLE',
  'コーヒー',
  'YUZU',
  '珈琲',
  'ORANGE',
  'BLACK',
  '抹茶ラテ',
  'ポテト',
  'のり塩',
  'おかき',
  'サラダ',
  'チョコ',
  '小豆',
  'いちご',
  '大福',
  'バター',
  'カフェ',
  '塩バニラ',
  'クリーム',
  'きなこ',
  '黒糖',
  '抹茶',
  'ショコラ',
  '海老',
  'カレー',
  '醤油',
  'わかめ',
  '北海道',
  '桜餅',
  'お米',
  '玄米',
  'ラーメン',
  '辛味噌',
  '天ぷら',
  '九州豚骨',
  'バナナ',
  'ナッツ',
  '果実',
  'バター塩',
  'Bitter',
  'グミ',
  'COCOA',
  'あずき',
  '山ぶどう',
  'キャラメル',
  'もも',
  '紅茶',
  '白桃',
  'CRISP',
  '自然の味',
  'バニラ',
  '富士の水',
  '杏仁',
  'やきそば',
  'CORN',
]
const packaging = [
  '#67a9d9',
  '#57833a',
  '#a95b2b',
  '#307248',
  '#bf903e',
  '#f4c12b',
  '#155c91',
  '#f6eddb',
  '#ec909d',
  '#a81b2a',
  '#875239',
  '#e39a20',
  '#3e251f',
  '#f8862e',
  '#232527',
  '#8cac6c',
  '#eaca37',
  '#359750',
  '#d3532c',
  '#a9bc60',
  '#7b3e26',
  '#a54b51',
  '#bb1444',
  '#edd6bb',
  '#f3cf7d',
  '#ac603c',
  '#a6d6dc',
  '#f0e2b4',
  '#d6ab55',
  '#522428',
  '#788a42',
  '#602418',
  '#d34631',
  '#e6b024',
  '#65251e',
  '#194737',
  '#f2e3ca',
  '#f8bdbf',
  '#f7ebe1',
  '#9a6949',
  '#b81a2d',
  '#bc4825',
  '#973b24',
  '#eeecd8',
  '#f7ce28',
  '#d6a154',
  '#cc3941',
  '#d09030',
  '#68361f',
  '#6b483d',
  '#3c4146',
  '#b95259',
  '#614289',
  '#e9bf86',
  '#e37597',
  '#b1603e',
  '#ffcbbe',
  '#30669d',
  '#42794b',
  '#e9d8b6',
  '#448cb8',
  '#edc0b6',
  '#dc5921',
  '#ffcb27',
]
function drawPacket(c, id, rng) {
  const darkType = [5, 7, 8, 16, 23, 24, 26, 27, 28, 33, 36, 37, 38, 43, 44, 53, 56, 59, 61, 63].includes(id)
  const background = packaging[id],
    ink = darkType ? '#422c22' : milk
  rect(c, 0, 0, 128, 176, background)
  if (id % 3 === 0) {
    polygon(c, '#ffffff46', 0, 36, 128, 24, 128, 105, 0, 146)
    polygon(c, '#00000015', 0, 77, 128, 51, 128, 63, 0, 102)
  } else if (id % 3 === 1) {
    for (let n = 0; n < 60; n++) ellipse(c, rng() * 128, rng() * 176, 1 + rng() * 4, 1 + rng() * 4, '#fff8e022')
  }
  rect(c, 8, 11, 34, 10, '#fff5dbde')
  text(c, 'A O B A', 25, 16, 9, '#44321f', 31, 800)
  const title = packageNames[id]
  if (id < 16) {
    if (id % 2) {
      rect(c, 39, 24, 50, 103, '#fff4cfcd')
      for (let k = 0; k < title.length; k++)
        text(
          c,
          title[k],
          64,
          32 + (84 / title.length) * (k + 0.48),
          98 / title.length,
          '#2c321f',
          42,
          800,
          'center',
          'Georgia,"Hiragino Mincho ProN",serif'
        )
    } else {
      text(c, title, 64, 53, 42, ink, id === 14 ? 91 : 106, 900)
      if (id === 10 || id === 12 || id === 14) coffee(c, 66, 111, 0.59, rng)
      else {
        polygon(c, '#ffffffb0', 0, 104, 32, 88, 58, 62, 91, 100, 128, 116, 128, 133, 0, 133)
        polygon(c, '#20416884', 0, 113, 44, 81, 31, 99, 58, 86, 128, 129, 0, 130)
      }
    }
    text(c, 'N A T U R A L   •   500ml', 64, 151, 11, ink, 110)
  } else {
    c.save()
    c.translate(64, 48)
    c.rotate((rng() - 0.5) * 0.19)
    text(c, title, 0.9, 2, 40, '#00000070', 112, 900)
    text(c, title, 0, 0, 40, ink, 112, 900)
    c.restore()
    packIllustration(c, id, rng)
    text(c, ['香ばしい風味', '毎日のおいしさ', 'こだわり素材', 'できたての味'][id % 4], 64, 151, 13, ink, 96)
    if (id % 4 === 1) {
      ellipse(c, 102, 89, 17, 17, '#fbdb44')
      text(c, '新!', 102, 89, 16, red, 30)
    }
  }
  rect(
    c,
    0,
    0,
    128,
    176,
    gradient(
      c,
      0,
      0,
      128,
      4,
      [0, '#12080970'],
      [0.07, '#00000018'],
      [0.16, '#ffffff4a'],
      [0.34, '#ffffff00'],
      [0.77, '#0904000a'],
      [0.85, '#fffded45'],
      [1, '#1c0d094d']
    )
  )
  for (const y of [0, 163]) {
    rect(c, 0, y, 128, 13, '#00000018')
    for (let k = 0; k < 128; k += 3) rect(c, k, y, 1, 13, '#fffdfd30')
    rect(c, 0, y + 6, 128, 1, '#ffffff7a')
  }
  if (id >= 16) {
    const folds = randomSequence(id * 3817 + 15)
    for (let i = 0; i < 16; i++) {
      const x = folds() * 124,
        y = i % 2 ? 12 : 164
      const tip = x + (folds() - 0.5) * 19,
        end = y + (i % 2 ? 1 : -1) * (7 + folds() * 33)
      polygon(c, '#f7ffff23', x, y, x + 3, y, tip, end)
      polygon(c, '#341c181c', x + 3, y, x + 6, y, tip, end)
    }
  }
}
function magazine(c, id, rng) {
  const fills = [
    '#d73a2a',
    '#436b97',
    '#32623f',
    '#ebc14a',
    '#ae4865',
    '#183755',
    '#4b7566',
    '#d57639',
    '#65a7c4',
    '#efcfa7',
    '#58303b',
    '#435249',
  ]
  const title = [
    '旅の時間',
    'MOUNTAIN',
    '暮らし',
    '週刊 旬',
    'SWEET',
    'NIGHT',
    '地球紀行',
    '食べ歩き',
    '富士と湖',
    'KITCHEN',
    '喫茶',
    'GEAR',
  ][id]
  const color = fills[id]
  rect(c, 0, 0, 160, 224, gradient(c, 0, 0, 72, 224, [0, color], [0.43, '#ead2b2'], [1, color]))
  if ([0, 1, 2, 5, 6, 8, 11].includes(id)) {
    const sx = 35 + rng() * 90
    ellipse(c, sx, 81, 19, 19, '#ffeaa2')
    for (let i = 0; i < 45; i++) ellipse(c, rng() * 160, 45 + rng() * 37, rng() * 20, rng() * 2, '#fffdec64')
    polygon(c, '#333b56', 0, 129, 34, 108, 65, 77, 79, 77, 120, 112, 160, 131, 160, 155, 0, 155)
    polygon(c, '#fffce6', 44, 98, 65, 77, 79, 77, 112, 105, 75, 89, 84, 100, 70, 89, 68, 100, 57, 93)
    rect(c, 0, 142, 160, 82, '#749197')
    for (let i = 0; i < 110; i++)
      rect(c, rng() * 160, 142 + rng() * 82, rng() * 29, 0.7 + rng() * 1.5, '#ffe4b56b')
  } else {
    ;(id % 2 ? coffee : strawberry)(c, 79, 114, 0.84, rng)
  }
  text(c, title, 81, 29, 38, '#261d205b', 149, 900, 'center', 'Georgia,serif')
  text(c, title, 80, 28, 38, milk, 149, 900, 'center', 'Georgia,serif')
  text(c, '2 0 2 6     •     12     W I N T E R', 80, 52, 8, '#f9f2e9', 143, 700)
  rect(c, 0, 170, 160, 54, id % 2 ? '#211f27b8' : '#fff4e8e3')
  text(
    c,
    ['日本の絶景', '今週の特集', '冬の旅へ', '山梨の休日'][id % 4],
    75,
    185,
    22,
    id % 2 ? milk : '#29313d',
    141
  )
  text(c, '週末、どこへ行こう？　保存版', 75, 207, 11, id % 2 ? '#ecce67' : '#af2928', 142)
  ellipse(c, 132, 134, 20, 20, id % 3 === 1 ? '#132434' : '#c32924')
  text(c, '特別号', 132, 133, 11, '#ffffff', 37)
}
function poster(c, id, rng) {
  const [heading, headline, price, foot, dark, color, accent, illustration] = [
    ['気軽にひと休み', '挽きたて珈琲', '120', 'AOBA  COFFEE', '#321712', '#9e673c', '#ffe4ac', coffee],
    ['おにぎり全品', '新米、入荷。', '150', '国産米 100％ 使用', '#650e12', '#c93421', '#fff2b1', rice],
    ['いちごフェア', 'ご褒美スイーツ', '298', '新発売　数量限定', '#cf3453', '#ee9a83', '#fffdee', strawberry],
    ['サクサク食感', 'おやつの時間', '158', '期間限定 特別価格', '#db4b1a', '#eb9b22', '#fff5ba', potato],
    ['今日のおすすめ', '塩むすび', '110', '富士山のおいしい水', '#0c413d', '#3e8c75', '#fff3ad', rice],
  ][id]
  rect(c, 0, 0, 320, 448, gradient(c, 0, 0, 108, 448, [0, dark], [0.48, color], [0.95, dark]))
  for (let k = 0; k < 260; ++k) {
    const radius = rng() * 5.1
    ellipse(c, rng() * 320, rng() * 448, radius, radius, '#fcf0c120')
  }
  rect(c, 10, 9, 300, 33, '#fff3d4f2')
  text(c, heading, 160, 26, 22, dark, 280)
  text(
    c,
    headline,
    160,
    88,
    id === 0 ? 46 : 51,
    milk,
    294,
    900,
    'center',
    'Georgia,"Hiragino Mincho ProN",serif'
  )
  illustration(c, 161, 218, 1.71, rng)
  text(c, price, 151, 348, 85, accent, 179, 900, 'center', 'Georgia,serif')
  text(c, '円', 258, 369, 29, accent, 46)
  text(c, '税込', 259, 341, 13, milk, 34)
  text(c, foot, 160, 413, 24, milk, 263, 800)
  c.strokeStyle = '#ffffffba'
  c.lineWidth = 1.5
  c.strokeRect(4, 4, 312, 440)
}
export function printedAtlas() {
  const c = canvas(2048, 2048)
  const rng = randomSequence(3540)
  const entries = {}
  function add(id, x, y, w, h, draw) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw()
    c.restore()
    const edge = 1.25
    entries[id] = [(x + edge) / 2048, 1 - (y + h - edge) / 2048, (x + w - edge) / 2048, 1 - (y + edge) / 2048]
  }
  rect(c, 0, 0, 2048, 2048, '#e0e0db')
  for (let i = 0; i < 64; ++i)
    add('item' + i, (i % 16) * 128, (i >> 4) * 176, 128, 176, () => drawPacket(c, i, rng))
  for (let i = 0; i < 12; ++i) add('book' + i, i * 160, 704, 160, 224, () => magazine(c, i, rng))
  for (const [i, price] of [458, 478, 498, 142, 154, 166].entries()) {
    add('foodPrice' + i, 1920, 704 + i * 37, 128, 37, () => {
      rect(c, 0, 0, 128, 37, '#fffceb')
      rect(c, 0, 2, 128, 3, i < 3 ? '#8a301a' : '#0e745c')
      text(c, '税込', 22, 14, 11, '#40312a', 36)
      for (let k = 0; k < 21; k++) rect(c, 5 + k * 1.86, 21, 1 + (k % 3) * 0.26, 12, '#302920')
      text(c, price + '円', 87, 21, 25, '#292225', 72)
    })
  }
  for (let i = 0; i < 5; ++i) add('ad' + i, i * 320, 928, 320, 448, () => poster(c, i, rng))
  add('pay', 1600, 928, 448, 448, () => {
    rect(c, 0, 0, 448, 448, '#fdfbf4')
    rect(c, 6, 6, 436, 94, red)
    text(c, 'ATM', 226, 51, 90, milk, 360, 900)
    text(c, '現金のお引き出し・お預け入れ', 224, 131, 26, '#21190e', 404, 700)
    const labels = [
      '交通系 IC',
      '電子マネー',
      'PAY',
      'カード',
      'Quick',
      '銀行',
      'QR 決済',
      'プリペイド',
      'ポイント',
    ]
    labels.forEach((label, n) => {
      const x = 9 + (n % 3) * 144,
        y = 160 + Math.floor(n / 3) * 63
      rect(c, x, y, 139, 56, [teal, navy, red, '#2975a2', '#e6ad2d', '#087eb6'][n % 6])
      text(c, label, x + 70, y + 29, 24, '#fffefa', 129)
    })
    rect(c, 6, 356, 436, 85, navy)
    text(c, '24 HOURS ・ 年中無休', 224, 399, 32, milk, 403, 800)
  })
  const sections = [
    ['冷たい飲み物', 'COLD DRINKS', navy],
    ['お弁当・惣菜', 'BENTO & DELI', '#984018'],
    ['おにぎり・サンド', 'RICE & SANDWICHES', '#06816e'],
    ['珈琲・果汁', 'COFFEE & JUICE', '#483527'],
    ['パン・お菓子', 'BAKERY & SNACKS', '#ab5222'],
    ['雑誌・書籍', 'MAGAZINES', '#37495e'],
    ['お会計', 'CHECKOUT', vivid],
    ['アイスクリーム', 'ICE CREAM', '#1386a5'],
  ]
  sections.forEach(([ja, en, ink], i) =>
    add('aisle' + i, (i % 4) * 512, 1376 + (i >> 2) * 96, 512, 96, () => {
      rect(c, 0, 0, 512, 96, ink)
      rect(c, 0, 82, 512, 5, '#ffdc8d')
      rect(c, 24, 22, 6, 38, milk)
      text(c, ja, 48, 42, 39, milk, 239, 900, 'left')
      text(c, en, 488, 46, 18, '#fff5d8', 177, 800, 'right')
    })
  )
  const binColors = ['#783d28', '#1b6299', '#38814a', '#a82c23']
  for (let i = 0; i < 4; i++)
    add('bin' + i, i * 320, 1568, 320, 144, () => {
      rect(c, 0, 0, 320, 144, '#f9f7eb')
      rect(c, 0, 2, 320, 83, binColors[i])
      text(c, ['もえるゴミ', 'ペットボトル', 'びん・カン', 'プラスチック'][i], 160, 44, 42, milk, 296)
      text(c, ['BURNABLE', 'PET  BOTTLES', 'BOTTLES & CANS', 'PLASTICS'][i], 160, 111, 23, binColors[i], 280)
    })
  add('door', 1280, 1568, 448, 144, () => {
    rect(c, 0, 0, 448, 144, '#fffef8')
    rect(c, 4, 4, 440, 136, vivid)
    text(c, '自 動 ド ア', 221, 50, 47, milk, 410)
    text(c, 'AUTOMATIC   DOOR', 222, 106, 25, '#f0fbfa', 371)
  })
  add('exit', 1728, 1568, 320, 144, () => {
    rect(c, 0, 0, 320, 144, '#059464')
    text(c, '←  非常口', 164, 58, 57, milk, 305)
    text(c, 'E X I T', 160, 114, 25, milk, 304)
  })
  for (let i = 0; i < 8; ++i)
    add('price' + i, i * 256, 1712, 256, 74, () => {
      rect(c, 0, 0, 256, 74, i % 3 ? '#fffbe9' : '#ffdc2c')
      rect(c, 2, 1, 252, 8, i % 3 ? navy : red)
      text(c, ['おすすめ', 'たっぷり', '税込価格', '新商品'][i % 4], 9, 23, 15, '#201e18', 91, 600, 'left')
      for (let k = 0; k < 42; k++) rect(c, 10 + k * 2.1, 36, rng() * 2, 28, '#24190d')
      text(
        c,
        String([128, 149, 176, 109, 238, 199, 110, 168][i]) + '円',
        171,
        43,
        51,
        i % 2 ? '#141519' : '#a9241a',
        146,
        800
      )
    })
  add('banner', 0, 1786, 1024, 180, () => {
    rect(c, 0, 0, 1024, 180, gradient(c, 0, 0, 0, 180, [0, '#63141b'], [0.42, '#b42320'], [1, '#6b141a']))
    for (let i = 0; i < 90; i++) ellipse(c, rng() * 1024, rng() * 180, 7 * rng(), 3, '#ecc46744', rng() * 3)
    rice(c, 103, 85, 1.23, rng)
    text(
      c,
      '炊きたて、新米おにぎり',
      548,
      80,
      75,
      '#fffaf0',
      667,
      900,
      'center',
      '"Hiragino Mincho ProN",serif'
    )
    text(c, '毎日のおいしさを、山梨から。', 540, 145, 26, '#ffe6a1', 619)
    ellipse(c, 951, 89, 66, 66, '#ffce62')
    text(c, '新発売', 951, 88, 36, '#781f17', 124)
    rect(c, 0, 3, 1024, 3, '#fffde2a6')
    rect(c, 0, 173, 1024, 3, '#fffde2a6')
  })
  for (let i = 0; i < 4; ++i)
    add('screen' + i, 1024 + i * 256, 1786, 256, 180, () => {
      rect(c, 0, 0, 256, 180, '#e2eae9')
      rect(c, 0, 0, 256, 36, i === 1 ? red : navy)
      text(c, ['お会計', 'ATM', 'レジ袋', '宅配サービス'][i], 128, 17, 23, milk, 240)
      text(c, ['¥ 1,234', 'お取引を選択', '袋はご利用ですか？', 'お荷物の受付'][i], 128, 72, 26, '#192d30', 232)
      for (let k = 0; k < 6; k++) {
        rect(c, 5 + (k % 3) * 83, 103 + Math.floor(k / 3) * 34, 78, 30, k % 3 === 2 ? '#ee8032' : '#277aa7')
        text(
          c,
          ['選択', '戻る', '決定', '中止', '確認', '次へ'][k],
          44 + (k % 3) * 83,
          118 + Math.floor(k / 3) * 34,
          16,
          milk,
          74
        )
      }
    })
  add('stripe', 0, 1966, 1024, 82, () => {
    rect(c, 0, 0, 1024, 82, '#0666ad')
    for (let i = 0; i < 2; i++) text(c, 'AOBA  MART', 250 + i * 518, 44, 33, '#e3f5fd', 274, 800)
    rect(c, 0, 69, 1024, 9, '#0da38d')
  })
  add('atm', 1024, 1966, 384, 82, () => {
    rect(c, 0, 0, 384, 82, '#bc1f23')
    text(c, '銀行 ATM', 192, 43, 63, milk, 360)
  })
  add('cafe', 1408, 1966, 640, 82, () => {
    rect(c, 0, 0, 640, 82, '#42271e')
    text(c, 'AOBA   C O F F E E', 320, 45, 54, '#f7da9e', 580, 700, 'center', 'Georgia,serif')
  })
  return { map: texture(c), uv: entries, palette: packaging }
}

function grain(c, strength, seed) {
  const frame = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
  const rng = randomSequence(seed)
  for (let i = 0; i < frame.data.length; i += 4) {
    const v = (rng() + rng() - 1) * strength
    frame.data[i] += v
    frame.data[i + 1] += v
    frame.data[i + 2] += v
  }
  c.putImageData(frame, 0, 0)
}
export function cladding() {
  const c = canvas(1024, 1024)
  const rng = randomSequence(1120)
  rect(c, 0, 0, 1024, 1024, '#d3d1c9')
  for (let i = 0; i < 5; ++i) {
    const x = i * 204.8
    rect(
      c,
      x,
      0,
      204.8,
      1024,
      gradient(
        c,
        x,
        0,
        x + 204.8,
        0,
        [0, '#2827205e'],
        [0.02, '#a29c8422'],
        [0.16, '#fffdec11'],
        [0.84, '#ece9db0d'],
        [0.985, '#13130425'],
        [1, '#ffffff7a']
      )
    )
    rect(c, x, 0, 1.6, 1024, '#3a342fd1')
    rect(c, x + 2, 0, 1.3, 1024, '#fffcf6c9')
    for (let j = 0; j < 5; j++) {
      const px = x + 13 + 163 * rng(),
        py = rng() * 410
      rect(
        c,
        px,
        py,
        1 + 7 * rng(),
        287,
        gradient(c, 0, py, 0, py + 287, [0, '#58453400'], [0.27, '#80624912'], [1, '#7e694200'])
      )
    }
  }
  for (const y of [75, 521, 972]) {
    rect(c, 0, y, 1024, 2.4, '#52463691')
    rect(c, 0, y + 2.6, 1024, 1.45, '#fff9eeaf')
    for (let i = 0; i < 5; i++) {
      const x = i * 204.8 + 7
      ellipse(c, x + 1, y - 7, 2.7, 2.7, '#6e6757cf')
      ellipse(c, x, y - 8, 2.3, 2.3, '#e7dfca')
      for (let k = 0; k < 40; k++) {
        const px = x + (rng() - 0.5) * (k % 2 ? 166 : 39),
          py = y + rng() * 8
        const h = rng() ** 2 * 326 + 4
        rect(c, px, py, rng() * 4 + 0.6, h, gradient(c, 0, py, 0, py + h, [0, '#6d503623'], [1, '#71604000']))
      }
    }
  }
  rect(
    c,
    0,
    0,
    1024,
    1024,
    gradient(
      c,
      0,
      0,
      0,
      1024,
      [0, '#180e047f'],
      [0.14, '#45392f12'],
      [0.32, '#fffce700'],
      [0.81, '#44362a08'],
      [0.956, '#372a1964'],
      [1, '#2c241692']
    )
  )
  for (let i = 0; i < 2900; i++)
    ellipse(c, 1024 * rng(), 1024 - rng() ** 3 * 156, 0.3 + 1.6 * rng(), 0.3 + 1.9 * rng(), '#57462d35')
  grain(c, 12, 32)
  return texture(c, true)
}

export function pavers() {
  const c = canvas(512, 512)
  const rng = randomSequence(107)
  rect(c, 0, 0, 512, 512, '#68635c')
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 16; j++) {
      const x = i * 32,
        y = j * 32,
        lum = Math.round(145 + 23 * rng())
      rect(c, x + 1, y + 1, 31, 31, 'rgb(' + lum + ',' + (lum - 11) + ',' + (lum - 26) + ')')
      rect(c, x + 1, y + 1, 30, 1, '#fffcee64')
      rect(c, x + 1, y + 1, 1, 31, '#fffcee44')
      rect(c, x + 1, y + 31, 31, 1, '#352e2254')
      if (rng() > 0.35) ellipse(c, x + rng() * 32, y + rng() * 32, 7 * rng(), 5 * rng(), '#5c463a22')
    }
  for (let i = 0; i < 3200; i++)
    rect(c, rng() * 512, rng() * 512, 1 + rng(), 1 + rng(), i % 2 ? '#3d2c1934' : '#e4d7c22f')
  grain(c, 20, 123)
  return texture(c, true)
}

export function floorPrint(colliders) {
  const c = canvas(2048, 1024)
  const rng = randomSequence(175)
  rect(c, 0, 0, 2048, 1024, '#a9a7a1')
  for (let i = 0; i < 40; i++)
    for (let j = 0; j < 20; j++) {
      const n = Math.floor(202 + rng() * 15)
      rect(
        c,
        51.2 * i + 0.6,
        51.2 * j + 0.6,
        50.6,
        50.6,
        'rgb(' + (n + 6) + ',' + (n + 2) + ',' + (n - 6) + ')'
      )
    }
  for (const a of colliders) {
    if (a.z1 > 0 || a.x1 > 10) continue
    const x = (10 + a.x1) * 102.4,
      y = (10 + a.z1) * 102.4
    const w = (a.x2 - a.x1) * 102.4,
      h = (a.z2 - a.z1) * 102.4
    for (const [blur, alpha] of [
      [60, 0.23],
      [18, 0.31],
      [5, 0.4],
    ]) {
      c.shadowColor = 'rgba(32,22,14,' + alpha + ')'
      c.shadowBlur = blur
      rect(c, x, y, w, h, '#615953')
    }
  }
  c.shadowBlur = 0
  for (let i = 0; i < 1024; i++) rect(c, rng() * 2048, rng() * 1024, 0.8 + rng() * 3, 1, '#89735a23')
  for (let j = 0; j < 8; j++) {
    const y = 85 + 123 * j
    rect(
      c,
      0,
      y - 36,
      2048,
      72,
      gradient(c, 0, y - 36, 0, y + 36, [0, '#fffffa00'], [0.49, '#fffdf568'], [1, '#fff7e900'])
    )
  }
  grain(c, 9, 452)
  return texture(c)
}
export function rubberMat() {
  const c = canvas(1024, 512)
  const rng = randomSequence(2102)
  rect(c, 0, 0, 1024, 512, '#24272b')
  rect(c, 13, 13, 998, 486, '#373938')
  for (let i = 0; i < 235; i++) rect(c, 17 + i * 4.21, 18, 1.6, 478, '#17191a')
  for (let i = 0; i < 2800; i++)
    rect(c, rng() * 1024, rng() * 512, rng() * 4, rng() * 2, i % 2 ? '#b0a59565' : '#a78b693e')
  for (let i = 0; i < 8; i++)
    ellipse(c, 100 + rng() * 800, rng() * 512, 20 + rng() * 9, 59, '#19171653', (rng() - 0.5) * 0.7)
  grain(c, 29, 106)
  return texture(c)
}

export function creviceShadow() {
  const c = canvas(128, 128, true)
  for (let i = 17; i <= 47; i++)
    rect(c, 64 - i, 64 - i, i * 2, i * 2, 'rgba(13,9,7,' + (1 - (i - 17) / 31) * 0.25 + ')')
  return texture(c)
}

export function glassWeathering() {
  const c = canvas(512, 1024)
  const rng = randomSequence(72004)
  rect(c, 0, 0, 512, 1024, '#070707')
  for (let i = 0; i < 225; i++) {
    const x = rng() * 512,
      y = rng() ** 3 * 1024
    const shade = 0.055 + rng() * 0.12
    const length = 15 + 220 * rng() ** 2
    rect(
      c,
      x,
      y,
      0.7 + rng() * 2.7,
      length,
      gradient(c, 0, y, 0, y + length, [0, 'rgba(180,177,170,' + shade + ')'], [1, '#dbd6ca00'])
    )
    ellipse(c, x, y, rng() * 1.2 + 0.38, rng() * 2 + 0.27, '#fafbf7a5')
  }
  for (let i = 0; i < 28; i++) {
    const x = rng() * 512,
      y = rng() * 1024
    const r = 22 + rng() * 73
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, '#fff6e813')
    g.addColorStop(1, '#fff6e800')
    rect(c, x - r, y - r, 2 * r, 2 * r, g)
  }
  rect(
    c,
    0,
    0,
    512,
    1024,
    gradient(c, 0, 0, 0, 1024, [0, '#f0f6ff3d'], [0.08, '#f0f6ff00'], [0.83, '#f0f6ff00'], [1, '#f0f6ff4b'])
  )
  grain(c, 13, 27)
  const map = texture(c, true)
  map.colorSpace = T.NoColorSpace
  return map
}

export function freshFoodArt() {
  const c = canvas(1024, 1024)
  const rng = randomSequence(19745)
  const uv = {}
  const card = (key, x, y, w, h, draw) => {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw()
    c.restore()
    uv[key] = [(x + 1.5) / 1024, 1 - (y + h - 1.5) / 1024, (x + w - 1.5) / 1024, 1 - (y + 1.5) / 1024]
  }
  for (let i = 0; i < 8; i++)
    card('meal' + i, (i % 4) * 256, Math.floor(i / 4) * 176, 256, 176, () => {
      rect(c, 0, 0, 256, 176, '#211e1b')
      rect(c, 6, 6, 244, 164, '#503328')
      rect(c, 10, 10, 236, 156, '#1f1814')
      const side = i % 2 ? 116 : 15
      rect(c, side, 15, 122, 146, '#e4d8bb')
      for (let j = 0; j < 530; j++) {
        ellipse(
          c,
          side + 5 + 110 * rng(),
          18 + 137 * rng(),
          3 + 3 * rng(),
          1.86 + 0.91 * rng(),
          j % 4 ? '#fffaf0' : '#c5b194',
          rng() * Math.PI
        )
      }
      for (let j = 0; j < 33; j++)
        ellipse(
          c,
          side + 61 + (rng() - 0.5) * 59,
          85 + (rng() - 0.5) * 64,
          1.5,
          2.3,
          '#34271e',
          rng() * Math.PI
        )
      ellipse(c, side + 58, 80, 13, 12, '#a22220')
      ellipse(c, side + 56, 76, 7, 5, '#d54d3a')
      const f = i % 2 ? 18 : 143
      for (let j = 0; j < 70; j++) {
        const hue = ['#5c852b', '#4f641a', '#9eab35', '#96af2c'][j % 4]
        ellipse(c, f + 85 * rng(), 25 + 89 * rng(), 5 + 7 * rng(), 6 + 9 * rng(), hue, rng() * Math.PI)
      }
      for (let j = 0; j < 4; j++) {
        const px = f + 24 + (j % 2) * 42,
          py = 40 + Math.floor(j / 2) * 42
        const g = c.createRadialGradient(px - 7, py - 9, 3, px, py, 31)
        g.addColorStop(0, i % 3 === 1 ? '#fee0a9' : '#f4c766')
        g.addColorStop(0.54, i % 3 === 1 ? '#df874d' : '#bf6825')
        g.addColorStop(1, '#623416')
        ellipse(c, px, py + 2, 25 + rng() * 2, 20 + rng() * 2, g, rng() * 3)
        for (let k = 0; k < 31; ++k)
          ellipse(
            c,
            px + 33 * (rng() - 0.5),
            py + 27 * (rng() - 0.5),
            rng() * 2.5,
            1.7,
            k % 2 ? '#542a1361' : '#ffeead96'
          )
      }
      rect(c, f, 117, 93, 40, '#e7ac35')
      for (let k = 0; k < 8; k++) rect(c, f + k * 12, 116, 1.6, 43, '#ac651a')
      rect(c, 12, 107, 105, 51, '#fff8e9ef')
      text(
        c,
        [
          '若鶏の唐揚げ',
          '鮭の幕の内',
          'のり弁当',
          '鶏そぼろ',
          '日替わり弁当',
          'ご飯と卵',
          '生姜焼き',
          'チキン弁当',
        ][i],
        64,
        123,
        15,
        '#24180e',
        97
      )
      text(c, String(458 + (i % 3) * 20) + '円', 63, 144, 17, '#8e1e0d', 97)
      polygon(c, '#ffffff37', 57, 10, 112, 10, 210, 163, 153, 163)
      polygon(c, '#ffffff58', 119, 10, 128, 10, 221, 163, 213, 163)
    })
  const flavors = ['紅しゃけ', 'ツナマヨ', '日高昆布', '紀州梅', '焼たらこ', 'おかか', '塩むすび', '明太子']
  const seals = ['#a42817', '#24548a', '#235537', '#a03731', '#b6522f', '#714027', '#0c8792', '#cf342f']
  for (let i = 0; i < 8; i++) {
    card('seal' + i, i * 128, 352, 128, 156, () => {
      rect(c, 0, 0, 128, 156, '#faf6df')
      rect(c, 0, 0, 128, 33, seals[i])
      text(c, '手 巻 お に ぎ り', 64, 17, 14, milk, 116)
      text(c, flavors[i], 64, 69, 35, '#171b17', 116, 900, 'center', '"Hiragino Mincho ProN",serif')
      text(c, '国 産 米 使 用', 64, 103, 13, seals[i], 108)
      rect(c, 0, 121, 128, 35, seals[i])
      text(c, '税込 ' + (142 + (i % 3) * 12) + ' 円', 64, 139, 18, milk, 114)
    })
    card('cup' + i, i * 128, 508, 128, 114, () => {
      const color = ['#b6505f', '#427147', '#734025', '#944d36', '#b78835', '#46759a', '#c7655c', '#a47383'][i]
      rect(c, 0, 0, 128, 114, color)
      ellipse(c, 65, 50, 63, 37, '#ffefd9')
      text(c, 'A O B A', 64, 37, 15, color, 95, 900, 'center', 'Georgia,serif')
      text(
        c,
        ['いちご', '抹茶', 'チョコ', 'キャラメル', 'バニラ', 'ミルク', '桃', '葡萄'][i],
        64,
        62,
        24,
        '#37201b',
        104
      )
      text(c, 'ICE  CREAM', 64, 99, 12, milk, 100)
      rect(
        c,
        0,
        0,
        128,
        114,
        gradient(c, 0, 0, 128, 0, [0, '#00000057'], [0.17, '#ffffff10'], [0.71, '#ffffff09'], [1, '#0000004f'])
      )
    })
  }
  for (let i = 0; i < 4; i++)
    card('coupon' + i, (i % 2) * 512, 622 + (i >> 1) * 201, 512, 201, () => {
      const [color, title, sub, price, picture] = [
        ['#133f72', '朝のコーヒー', '毎日 6:00 〜 11:00', '20円引', coffee],
        ['#aa3223', '新米 おむすび', '山梨のおいしいお米', '150円', rice],
        ['#22643f', 'おやつ時間', '対象のお菓子 2個で', '30円引', potato],
        ['#ad364d', 'いちごフェア', '期間限定スイーツ', '新発売', strawberry],
      ][i]
      rect(c, 0, 0, 512, 201, color)
      for (let k = 0; k < 85; k++) ellipse(c, rng() * 512, rng() * 201, 5 * rng(), 3 * rng(), '#fff6be36')
      rect(c, 5, 5, 502, 4, '#fed47f')
      rect(c, 5, 192, 502, 4, '#fed47f')
      picture(c, 115, 103, 1.24, rng)
      text(c, title, 354, 48, 40, milk, 272)
      text(c, sub, 351, 89, 21, '#fff9e3', 265)
      text(c, price, 356, 144, 58, '#ffe164', 242)
    })
  grain(c, 10, 890)
  return { map: texture(c), uv }
}

export function auxiliaryPrints() {
  const c = canvas(1024, 1024),
    rng = randomSequence(753)
  const uv = {}
  function item(id, x, y, w, h, draw) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw()
    c.restore()
    uv[id] = [(x + 1) / 1024, 1 - (y + h - 1) / 1024, (x + w - 1) / 1024, 1 - (y + 1) / 1024]
  }
  for (let i = 0; i < 48; i++)
    item('side' + (i + 16), (i % 10) * 100, Math.floor(i / 10) * 142, 100, 142, () => {
      rect(c, 0, 0, 100, 142, packaging[i + 16])
      rect(
        c,
        0,
        0,
        100,
        142,
        gradient(
          c,
          0,
          0,
          100,
          11,
          [0, '#180b0760'],
          [0.18, '#fffbe651'],
          [0.39, '#15070012'],
          [0.84, '#fff3cf1b'],
          [1, '#260d065f']
        )
      )
      rect(c, 8, 12, 83, 77, '#fffbe7eb')
      text(c, packageNames[i + 16], 49, 22, 13, '#382419', 72)
      rect(c, 12, 30, 72, 1, '#483126')
      for (let j = 0; j < 10; j++) {
        const ty = 34 + j * 5.2
        if (j === 4 || j === 8) rect(c, 14, ty, 66, 0.7, '#645245')
        else
          for (let k = 0; k < 22; k++) rect(c, 13 + k * 3.25, ty, 1 + rng() * 1.6, 1.4 + rng() * 2, '#39271cbd')
      }
      rect(c, 13, 96, 72, 33, '#fffdf4ef')
      for (let k = 0; k < 36; k++) rect(c, 16 + k * 1.85, 99, 0.52 + rng() * 1.3, 20, '#141517')
      text(c, '4 58910 ' + (160004 + i * 21), 49, 124, 7.6, '#201f1d', 61)
      for (const y of [3, 136]) for (let k = 0; k < 30; k++) rect(c, 2 + k * 3.25, y, 1.1, 5, '#ffffff66')
    })
  for (let i = 0; i < 3; i++)
    item('notice' + i, i * 218, 711, 218, 313, () => {
      const shade = [vivid, '#af2020', '#13815e'][i]
      rect(c, 0, 0, 218, 313, '#fffaf0')
      rect(c, 7, 7, 204, 50, shade)
      text(c, ['お知らせ', 'スタッフ募集', '地域のご案内'][i], 110, 33, 29, milk, 190)
      text(c, ['宅配便受付中', '一緒に働こう！', '河口湖周辺マップ'][i], 109, 82, 23, '#232221', 193)
      if (i === 2) {
        rect(c, 10, 110, 198, 144, '#d5eac1')
        ellipse(c, 105, 151, 56, 30, '#8ac7d8', -0.51)
        for (let k = 0; k < 23; k++) {
          const y = 116 + 122 * rng()
          polygon(c, '#fcfaf3', 10, y, 89, y - 4, 207, y + (k % 5), 207, y + 5 + (k % 5), 89, y - 1, 10, y + 3)
        }
        ellipse(c, 132, 207, 9, 9, red)
      } else {
        rect(c, 11, 108, 196, 49, '#f9e2a8')
        text(c, i ? '時給 1,180 円〜' : '24時間対応', 109, 134, 26, shade, 177)
        for (let k = 0; k < 8; k++) {
          rect(c, 13, 170 + k * 12, 12, 9, shade)
          for (let n = 0; n < 26; n++)
            rect(c, 29 + n * 6.7, 171 + k * 12, 3 + rng() * 2, 4 + rng() * 3, '#2c2b26bf')
        }
      }
      rect(c, 8, 273, 202, 32, shade)
      text(c, 'AOBA  MART   河口湖店', 109, 289, 14, milk, 192)
    })
  item('bag', 654, 711, 243, 313, () => {
    rect(c, 0, 0, 243, 313, '#d3ac75')
    for (let i = 0; i < 80; i++) rect(c, 243 * rng(), 0, 0.7 + rng() * 3, 313, '#5636160c')
    logo(c, 64, 71, 112)
    wordmark(c, 23, 185, 197, 26)
    text(c, 'ア オ バ マ ー ト', 121, 232, 17, '#17375c', 154)
    rect(c, 0, 280, 243, 7, '#03554a')
  })
  item('push', 897, 711, 127, 313, () => {
    rect(c, 0, 0, 127, 313, '#e1f3f4')
    rect(c, 6, 6, 115, 301, '#1376a2')
    text(c, 'PULL', 63, 57, 32, milk, 104)
    text(c, '引', 63, 134, 63, milk, 98)
    text(c, 'く', 63, 207, 63, milk, 98)
    text(c, '←', 63, 269, 51, milk, 94)
  })
  grain(c, 12, 985)
  return { map: texture(c), uv }
}
