import * as T from 'three'
import { createWorkshop, canvasMap, light, seeded, TAU, HALF, PI } from './props-kit.js'
import { fascia } from './store-art.js'

const white = 0xf1f1e9,
  chrome = 0xc6cbcf,
  shadow = 0x141b25,
  charcoal = 0x30343c
const ice = light(0xddf3ff, 2.3)
const signs = [-1, 1]
function rect(c, x, y, w, h, col, r = 0) {
  c.fillStyle = col
  if (!r) c.fillRect(x, y, w, h)
  else {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
}
function type(
  c,
  str,
  x,
  y,
  font,
  col,
  max = 1e4,
  weight = 800,
  family = '"Hiragino Sans","Yu Gothic",Meiryo,sans-serif'
) {
  c.fillStyle = col
  c.font = weight + ' ' + font + 'px ' + family
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(str, x, y, max)
}
function ellipse(c, x, y, w, h, col) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, TAU)
  c.fillStyle = col
  c.fill()
}
function grad(c, x, y, x1, y1, stops) {
  const g = c.createLinearGradient(x, y, x1, y1)
  for (const [n, s] of stops) g.addColorStop(n, s)
  return g
}

function bottleLabels() {
  const palettes = [
    ['#78b53b', '#fff59a', '緑茶', '静 岡 県 産'],
    ['#eee179', '#236b38', '濃茶', '京都宇治茶'],
    ['#045469', '#faf9dd', '匠', '玉 露 入 り'],
    ['#ededed', '#0b4f98', '天然水', '富士山麓'],
    ['#2475c2', '#ffffff', 'AQUA', 'MINERAL'],
    ['#ffbd23', '#ae3517', 'ゆず', '果 汁  20％'],
    ['#e53125', '#fff7e7', 'Cola', 'SPARKLING'],
    ['#207cc9', '#ffffff', 'ION', 'SPORTS  +'],
    ['#dadbd7', '#155db4', '雪どけ', 'SODA  WATER'],
    ['#293653', '#d8bd83', 'BOSSY', 'COFFEE'],
    ['#e1b68b', '#5e2913', 'LATTE', 'ミルク 珈琲'],
    ['#2c2424', '#fffad9', 'BLACK', '無糖'],
    ['#f1632b', '#fff7ca', 'みかん', '山 梨 産'],
    ['#fda7cc', '#ab173c', '白 桃', 'し ぼ り'],
    ['#ffffff', '#2e8792', 'MINT', 'SODA'],
    ['#ba2d2c', '#f8c75c', '極', '炭焼珈琲'],
    ['#191c25', '#a7ed37', 'ZAP', 'ENERGY'],
    ['#f4f4f0', '#e83846', 'MILK', '北海道産'],
  ]
  return canvasMap(1152, 576, (c) => {
    for (let i = 0; i < palettes.length; i++) {
      c.save()
      c.translate((i % 6) * 192, Math.floor(i / 6) * 192)
      const [base, fg, title, info] = palettes[i]
      rect(c, 0, 0, 192, 192, base)
      for (let j = 0; j < 15; j++) rect(c, 12 * j, 8, 1, 174, '#ffffff19')
      c.save()
      c.translate(96, 88)
      c.rotate(i % 2 ? -0.15 : 0.105)
      rect(c, -140, -45, 280, 89, i % 4 === 1 ? fg : '#0000000d')
      if (i % 3 === 1) rect(c, -140, -47, 280, 4, '#ffffffaa')
      type(c, title, 0, 1, title.length > 3 ? 40 : 55, i % 4 === 1 ? base : fg, 157, 900)
      c.restore()
      type(c, info, 96, 150, 16, fg, 132, 700)
      type(c, i % 3 ? 'AOBA' : 'FUJI 1958', 96, 25, 13, fg, 98, 800)
      rect(c, 6, 174, 180, 3, fg)
      rect(c, 8, 181, 176, 1, fg)
      rect(
        c,
        0,
        0,
        192,
        192,
        grad(c, 0, 0, 192, 0, [
          [0, '#131c409c'],
          [0.21, '#ffffff10'],
          [0.27, '#ffffff6d'],
          [0.37, '#ffffff09'],
          [0.73, '#00000000'],
          [0.9, '#00032757'],
          [1, '#0f175982'],
        ])
      )
      c.restore()
    }
  })
}

function shelfMap() {
  return canvasMap(1152, 960, (c, w) => {
    const rand = seeded(7812345)
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(0, j * 320)
      rect(
        c,
        0,
        0,
        w,
        320,
        grad(c, 0, 0, 0, 320, [
          [0, '#64759d'],
          [0.1, '#bfdfff'],
          [0.25, '#f4feff'],
          [0.68, '#eff9ff'],
          [0.76, '#a0ccf3'],
          [0.79, '#f6fdff'],
          [0.91, '#3a4355'],
          [1, '#222635'],
        ])
      )
      for (let i = 0; i < 190; i++) {
        const x = rand() * w,
          y = rand() * 132 + 12,
          r = rand() * 14 + 1
        ellipse(c, x, y, r, r, '#46afec47')
        ellipse(c, x + r * 0.09, y - r * 0.05, r * 0.76, r * 0.75, '#f1ffff7b')
      }
      for (let i = 0; i < 12; i++) {
        const x = i * 96 + 48
        rect(c, x - 43, 235, 86, 32, j === 2 ? '#da4b26' : '#1446ca', 4)
        type(c, j === 2 ? 'あったか〜い' : 'つめた〜い', x, 252, 14, '#fff', 76)
        rect(c, x - 44, 268, 88, 50, '#232b3c', 8)
        rect(c, x - 34, 273, 68, 35, j === 2 ? '#95292c' : '#0d469a', 14)
        type(c, j === 2 ? '¥130' : i % 3 === 2 ? '¥150' : '¥160', x, 290, 21, '#f4fcff', 52)
      }
      c.restore()
    }
  })
}
function vendPoster() {
  return canvasMap(1024, 512, (c) => {
    rect(
      c,
      0,
      0,
      512,
      512,
      grad(c, 0, 0, 512, 512, [
        [0, '#303e57'],
        [0.6, '#252630'],
        [1, '#b3774e'],
      ])
    )
    type(c, '深煎りの香り。', 256, 63, 53, '#fff5db', 460)
    type(c, 'A O B A    R O A S T', 256, 126, 24, '#ffdc90', 441)
    ellipse(c, 250, 409, 168, 42, '#7f6446')
    ellipse(c, 250, 391, 176, 51, '#f0e3be')
    ellipse(c, 382, 295, 59, 65, '#fff1d3')
    ellipse(c, 379, 296, 39, 40, '#8f6138')
    rect(c, 127, 238, 246, 154, '#ece6d9', 65)
    ellipse(c, 250, 236, 124, 49, '#f6f1de')
    ellipse(c, 250, 236, 112, 40, '#5a341f')
    ellipse(c, 250, 236, 99, 33, '#34221c')
    type(c, 'COFFEE', 250, 324, 37, '#473427', 207)
    type(c, '新 発 売', 256, 466, 32, '#fff8e5', 360)
    rect(c, 512, 0, 512, 512, '#d82a1d')
    rect(c, 524, 12, 488, 488, '#faee81', 11)
    rect(c, 534, 22, 468, 468, '#d92718', 9)
    type(c, 'PRICE DOWN', 768, 110, 53, '#fff', 416, 900)
    type(c, '100', 771, 296, 269, '#221a17', 406, 900, 'Arial,sans-serif')
    type(c, '100', 762, 286, 269, '#ffe359', 409, 900, 'Arial,sans-serif')
    type(c, '円 か ら', 768, 431, 35, '#fff', 420)
  })
}

function vending(scene, out) {
  const b = createWorkshop(scene, 'Beverage vending machines')
  const { at, box, rod, face, patch, texture, oval } = b
  const labels = texture(bottleLabels(), true),
    panel = texture(shelfMap(), true),
    posters = texture(vendPoster())
  const glass = new T.MeshStandardMaterial({
    color: 0x9ac8dd,
    metalness: 0.74,
    roughness: 0.14,
    opacity: 0.09,
    transparent: true,
    depthWrite: false,
  })
  const decals = texture(
    canvasMap(768, 384, (c) => {
      rect(c, 0, 0, 768, 192, '#bb1f26')
      type(c, 'Aoba    DRINKS', 384, 90, 96, '#fff', 680, 900)
      rect(c, 0, 162, 768, 8, '#ffccc0')
      rect(c, 0, 192, 768, 192, '#0e448c')
      rect(c, 0, 201, 768, 9, '#71ccef')
      type(c, '富士の天然水', 384, 289, 104, '#f5fbff', 654, 900)
      rect(c, 0, 358, 768, 9, '#71ccef')
    })
  )
  const price = texture(
    canvasMap(768, 80, (c) => {
      ;['100', '130', '150', '160'].forEach((amount, i) => {
        const x = i * 192
        rect(c, x, 0, 192, 80, '#192543')
        rect(c, x + 6, 5, 180, 70, i < 2 ? '#8f221d' : '#3052af', 24)
        rect(c, x + 11, 10, 170, 60, '#162042', 20)
        type(c, '¥' + amount, x + 105, 41, 46, '#ebfeff', 120, 800, 'Arial,sans-serif')
      })
    }),
    true
  )
  const notices = texture(
    canvasMap(768, 512, (c) => {
      rect(c, 0, 0, 384, 256, '#f6f3e5')
      rect(c, 6, 6, 372, 244, '#394048')
      rect(c, 10, 10, 364, 236, '#f6f3e5')
      rect(c, 11, 11, 362, 67, '#f3be41')
      type(c, '▲   注意', 191, 48, 40, '#25282e', 300)
      type(c, '転倒の危険があります', 192, 112, 26, '#15191f', 342)
      type(c, '本体を揺らさないでください', 192, 156, 21, '#252733', 352)
      rect(c, 24, 183, 336, 2, '#60616a')
      type(c, '管理番号　 58 - 271', 192, 215, 22, '#303945', 310)
      rect(c, 384, 0, 384, 256, '#f4f3eb')
      rect(c, 392, 8, 368, 240, '#116e62', 12)
      type(c, '節 電 中', 576, 84, 72, '#fffced', 321)
      type(c, '消費電力の削減に', 576, 162, 31, '#e9f8f0', 340)
      type(c, '取り組んでいます', 576, 205, 31, '#e9f8f0', 340)
      rect(c, 0, 256, 384, 128, '#283037')
      type(c, '▲　取 出 口　▲', 192, 326, 41, '#e1e7e6', 345)
      rect(c, 0, 384, 384, 128, '#e7ebea')
      type(c, 'つり銭・返却口', 192, 452, 42, '#0b416c', 355)
      rect(c, 384, 256, 384, 128, '#e5e7e3')
      rect(c, 394, 264, 364, 39, '#13538c')
      type(c, 'お問い合わせ', 576, 284, 27, '#ffffff', 324)
      type(c, '管理番号  1208 - A', 576, 339, 29, '#193449', 340)
      rect(c, 384, 384, 384, 128, '#213543')
      type(c, 'IC　タッチ', 532, 446, 43, '#eaf5ef', 224)
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        c.lineWidth = 6
        c.strokeStyle = '#8adfd9'
        c.arc(665, 449, 27 + j * 17, -0.79, 0.79)
        c.stroke()
      }
    }),
    false,
    { roughness: 0.53 }
  )
  const rand = seeded(3249)
  for (const [i, x] of [-8.56, -7.28].entries()) {
    const body = i ? 0xe4e4dd : 0x153e99
    const labelUv = [0, i ? 0.502 : 0.002, 1, 0.496]
    at([x, 0.14, 0], [0, 0, 0], () => {
      for (const s of signs) {
        for (let j = 0; j < 3; j++)
          box([s * 0.39 + (j - 1) * 0.143, 0.034, 0.609], [0.136, 0.068, 0.842], 0x96918a, 'matte', 0.008)
        box([s * 0.38, 0.079, 0.611], [0.275, 0.024, 0.791], 0x565352, 'zinc')
        for (const z of [0.314, 0.896])
          rod([s * 0.38, 0.076, z], [s * 0.38, 0.138, z], 0.035, 0x6c6f73, 'steel', 8)
      }
      box([0, 1.007, 0.551], [1.191, 1.813, 0.766], body, 'enamel', 0.031)
      box([0, 1.001, 0.956], [1.187, 1.804, 0.111], body, 'enamel', 0.015)
      const outer = i ? 1 : -1
      at([outer * 0.596, 0, 0.546], [0, outer * HALF, 0], () => {
        box([-0.346, 1.003, 0.0001], [0.006, 1.72, 0.004], charcoal, 'rubber')
        box([0.337, 1.003, 0.0001], [0.007, 1.72, 0.004], i ? 0xb9bdbb : 0x224985, 'zinc')
        for (const y of [0.314, 0.979, 1.711]) {
          box([-0.349, y, 0.007], [0.017, 0.108, 0.016], i ? 0xa4a6a5 : 0x24427a, 'zinc', 0.004)
          rod([-0.352, y - 0.041, 0.012], [-0.352, y + 0.041, 0.012], 0.007, chrome, 'steel', 6)
        }
        box([0.061, 0.438, 0.0015], [0.399, 0.284, 0.004], i ? 0xc4c7c5 : 0x183978, 'enamel', 0.002)
        for (let j = 0; j < 10; j++) {
          const y = 0.328 + j * 0.024
          box([0.061, y, 0.005], [0.341, 0.009, 0.004], i ? 0x5f6568 : 0x111e3e, 'matte')
          box([0.061, y + 0.008, 0.007], [0.348, 0.012, 0.009], body, 'enamel', 0, [-0.29, 0, 0])
        }
        for (const s of signs)
          for (const y of [0.308, 0.57])
            rod([0.061 + s * 0.188, y, 0.003], [0.061 + s * 0.188, y, 0.008], 0.005, chrome, 'steel', 6)
        face(
          [0.042, 0.729, 0.0055],
          0.224,
          0.147,
          notices,
          0xffffff,
          [0, 0, 0.007],
          [0.001, 0.502, 0.498, 0.496]
        )
        if (i) {
          face(
            [-0.116, 1.473, 0.005],
            0.227,
            0.151,
            notices,
            0xffffff,
            [0, 0, -0.018],
            [0.502, 0.502, 0.496, 0.496]
          )
          for (const s of signs)
            box([-0.116 + s * 0.069, 1.549, 0.006], [0.046, 0.016, 0.003], 0xd6cfae, 'matte', 0, [
              0,
              0,
              s * 0.103,
            ])
        }
      })
      box([0, 0.17, 1.01], [1.096, 0.106, 0.022], shadow, 'matte', 0.005)
      for (let v = -20; v <= 20; v++) box([v * 0.026, 0.17, 1.024], [0.013, 0.083, 0.009], body, 'enamel')
      box([-0.047, 1.394, 1.015], [1.036, 0.931, 0.027], charcoal, 'rubber', 0.013)
      face([-0.047, 1.394, 1.034], 1.01, 0.893, panel, light(0xffffff, 2.23))
      for (let j = 0; j < 3; j++) {
        const base = 1.841 - 0.298 * (j + 1)
        box([-0.047, base + 0.061, 1.061], [1.015, 0.009, 0.056], chrome, 'steel')
        box([-0.047, base + 0.288, 1.058], [1.013, 0.012, 0.054], light(0xd8edff, 3.75), 'glow')
        for (let n = 0; n < 12; n++) {
          const index = (n + j * 6 + i * 4) % 18,
            cx = -0.047 + (n - 5.5) * 0.084
          const bottle = j === 0 || (j === 1 && (n < 5 || n > 8))
          const h = (bottle ? 0.177 : 0.125) + rand() * 0.026,
            y = base + 0.067,
            r = bottle ? 0.031 : 0.034
          const col = [0x87b655, 0x284793, 0xe9efee, 0xe44839][(index + 3) % 4]
          const crop = [(index % 6) / 6 + 0.002, 1 - (Math.floor(index / 6) + 1) / 3 + 0.002, 0.1627, 0.329]
          patch(
            6,
            1,
            (u, v) => {
              const a = (u - 0.5) * PI
              return [cx + Math.sin(a) * r, y + v * h, 1.048 + Math.cos(a) * r]
            },
            light(0xffffff, 1.42),
            labels,
            crop
          )
          if (bottle) {
            rod(
              [cx, y + h - 0.003, 1.049],
              [cx, y + h + 0.018, 1.049],
              r,
              light(0xcbdee2, 1.18),
              'glow',
              7,
              0.014,
              true
            )
            rod([cx, y + h + 0.018, 1.049], [cx, y + h + 0.031, 1.049], 0.015, col, 'glow', 7)
          } else {
            box([cx, y + h, 1.063], [0.058, 0.005, 0.027], chrome, 'steel')
          }
          box([cx, base + 0.027, 1.036], [0.076, 0.032, 0.01], 0x203973, 'enamel')
          const priceId = j === 2 ? (n % 4 === 0 ? 0 : 1) : n % 3 === 2 ? 2 : 3
          face(
            [cx, base + 0.027, 1.042],
            0.074,
            0.031,
            price,
            light(0xffffff, 1.83),
            [0, 0, 0],
            [priceId * 0.25, 0, 0.25, 1]
          )
          oval(
            [cx - 0.029, base + 0.026, 1.044],
            [0.004, 0.004, 0.002],
            rand() < 0.066 ? 0xff2020 : ice,
            'glow',
            [0, 0, 0],
            6
          )
        }
      }
      face([-0.047, 1.394, 1.085], 1.015, 0.894, glass)
      for (const s of signs)
        box([-0.047 + s * 0.516, 1.394, 1.057], [0.022, 0.923, 0.09], body, 'enamel', 0.007)
      box([-0.047, 0.928, 1.05], [1.038, 0.022, 0.089], body, 'enamel', 0.007)
      box([-0.047, 1.86, 1.05], [1.038, 0.022, 0.089], body, 'enamel', 0.007)
      box([-0.089, 0.482, 1.017], [0.765, 0.172, 0.028], shadow, 'rubber', 0.011)
      box([-0.089, 0.498, 1.038], [0.72, 0.113, 0.028], 0x3b414b, 'enamel', 0.011)
      box([-0.089, 0.438, 1.063], [0.756, 0.031, 0.041], 0x191e27, 'rubber', 0.01)
      face([-0.089, 0.493, 1.054], 0.205, 0.067, notices, 0xffffff, [0, 0, 0], [0.002, 0.253, 0.496, 0.243])
      for (const s of signs)
        rod([-0.089 + s * 0.328, 0.494, 1.043], [-0.089 + s * 0.328, 0.494, 1.056], 0.006, chrome, 'steel', 6)
      face([0.456, 0.473, 1.015], 0.166, 0.052, notices, 0xffffff, [0, 0, 0], [0.002, 0.003, 0.496, 0.243])
      face([-0.364, 0.761, 1.016], 0.361, 0.271, posters, 0xffffff, [0, 0, 0], [0, 0, 0.499, 1])
      face([-0.092, 0.297, 1.032], 0.354, 0.201, posters, 0xffffff, [0, 0, 0], [0.501, 0, 0.498, 1])
      face([0.18, 0.644, 1.015], 0.672, 0.077, decals, 0xffffff, [0, 0, 0], labelUv)
      box([0.138, 0.813, 1.022], [0.129, 0.115, 0.02], shadow, 'rubber', 0.009)
      box([0.138, 0.818, 1.035], [0.091, 0.066, 0.009], 0x172e3e, 'enamel')
      face([0.138, 0.817, 1.041], 0.09, 0.03, notices, 0xffffff, [0, 0, 0], [0.502, 0.003, 0.496, 0.243])
      box([0.258, 0.837, 1.021], [0.073, 0.052, 0.018], 0x232432, 'rubber')
      box([0.258, 0.838, 1.033], [0.049, 0.018, 0.014], light(0x68ff79, 3.3), 'glow')
      box([0.329, 0.777, 1.025], [0.116, 0.082, 0.021], shadow, 'rubber', 0.005)
      for (let j = 0; j < 5; j++)
        box([0.293 + j * 0.017, 0.76, 1.039], [0.011, 0.007, 0.006], light(0x59ff8e, 2.6), 'glow')
      box([0.422, 0.841, 1.026], [0.153, 0.091, 0.027], shadow, 'rubber', 0.018)
      rod([0.477, 0.844, 1.033], [0.477, 0.844, 1.058], 0.043, i ? 0x9e9879 : 0xb5b0a2, 'steel', 14)
      box([0.474, 0.844, 1.06], [0.008, 0.05, 0.006], shadow, 'rubber')
      box([0.407, 0.838, 1.056], [0.062, 0.014, 0.017], 0xdb5227, 'enamel', 0.005, [0, 0, 0.3])
      box([0.456, 0.369, 1.033], [0.119, 0.126, 0.041], shadow, 'rubber', 0.016)
      box([0.456, 0.343, 1.053], [0.1, 0.046, 0.023], 0x8d392c, 'enamel', 0.009)
      box([0.53, 1.062, 1.03], [0.057, 0.168, 0.025], chrome, 'steel', 0.012)
      rod([0.53, 1.065, 1.042], [0.53, 1.065, 1.054], 0.019, shadow, 'steel', 10)
      face([-0.507, 0.263, 1.017], 0.137, 0.045, notices, 0xffffff, [0, 0, 0.012], [0.502, 0.253, 0.496, 0.243])
      face([0.454, 0.732, 1.017], 0.143, 0.043, notices, 0xffffff, [0, 0, 0], [0.502, 0.253, 0.496, 0.243])
      box([-0.061, 1.945, 0.987], [0.715, 0.169, 0.015], body, 'enamel', 0.005)
      face([-0.061, 1.945, 0.996], 0.704, 0.158, decals, 0xffffff, [0, 0, 0], labelUv)
    })
    out.lights.push({ type: 'vending', x, y: 1.55, z: 1.292, color: 0xd1eaff, intensity: 2.9, distance: 3.46 })
    out.colliders.push({ x1: x - 0.617, x2: x + 0.617, z1: 0.149, z2: 1.097 })
  }
  b.finish()
}

function pylon(scene, out) {
  const b = createWorkshop(scene, 'AOBA roadside pylon')
  const { at, box, face, rod, texture } = b
  const x = 11.6,
    z = 8.8,
    yaw = -0.51
  const main = texture(fascia(2.56, 1.71), true),
    stripe = texture(
      canvasMap(1536, 256, (c, w, h) => {
        rect(c, 0, 0, w, h, '#eeeede')
        const sections = [
          ['#194eba', '24 OPEN'],
          ['#e73235', 'ATM'],
          ['#13856c', '酒'],
          ['#2352a2', 'たばこ'],
        ]
        const stops = [0, 525, 907, 1113, 1536]
        sections.forEach(([col, str], i) => {
          const left = stops[i],
            width = stops[i + 1] - left
          rect(c, left + 5, 5, width - 10, h - 10, col)
          type(c, str, left + width * 0.5, 140, i === 0 ? 121 : 148, 'white', width - 46, 900)
        })
      }),
      true
    )
  const parking = texture(
    canvasMap(768, 256, (c, w, h) => {
      rect(c, 0, 0, w, h, '#f5f6f3')
      rect(c, 6, 6, w - 12, h - 12, '#2254ab', 10)
      type(c, 'P', 125, 144, 201, 'white', 196, 900, 'Arial,sans-serif')
      type(c, '←', 390, 109, 210, 'white', 255, 900)
      type(c, '入口', 622, 136, 95, 'white', 199, 800)
    }),
    true
  )
  at([x, 0, z], [0, yaw, 0], () => {
    box([0, 0.163, 0], [0.88, 0.326, 0.834], 0x8c8d88, 'matte', 0.026)
    box([0, 0.364, 0], [0.615, 0.085, 0.58], 0x87939b, 'zinc', 0.011)
    for (const sx of signs)
      for (const sz of signs)
        rod([sx * 0.243, 0.4, sz * 0.216], [sx * 0.243, 0.446, sz * 0.216], 0.029, chrome, 'steel', 6)
    box([0, 3.728, 0], [0.372, 6.698, 0.275], 0xafb5b7, 'enamel', 0.027)
    for (const y of [0.731, 2.28, 3.02, 5.63]) box([0, y, 0], [0.393, 0.057, 0.294], 0x8c9196, 'zinc')
    for (const y of [0.824, 0.925, 1.026]) box([0, y, 0], [0.373, 0.054, 0.277], 0x384e87, 'enamel')
    for (const [y, w, h, d, mat, e] of [
      [6.6, 2.56, 1.71, 0.339, main, 2.14],
      [5.43, 2.53, 0.421, 0.304, stripe, 1.79],
      [4.624, 1.57, 0.522, 0.278, parking, 1.81],
    ]) {
      box([0, y, 0], [w + 0.074, h + 0.074, d], 0x717e8b, 'zinc', 0.023)
      for (const s of signs) {
        box([0, y, s * (d / 2 - 0.001)], [w + 0.019, h + 0.019, 0.031], charcoal, 'rubber', 0.012)
        face([0, y, s * (d / 2 + 0.017)], w, h, mat, light(0xffffff, e), [0, s > 0 ? 0 : PI, 0])
        for (const j of signs)
          box([s * (w / 2 + 0.011), y, j * (d / 2 + 0.014)], [0.013, h + 0.049, 0.011], 0x91a1aa, 'steel')
      }
    }
    for (const sx of signs) box([sx * 0.336, 5.133, 0], [0.063, 0.849, 0.101], 0x8798a0, 'zinc')
  })
  b.finish()
  out.lights.push({ type: 'pylon', x, y: 6.59, z, color: 0xc5e1ff, intensity: 8.4, distance: 9.3 })
  out.colliders.push({ x1: x - 0.5, x2: x + 0.5, z1: z - 0.49, z2: z + 0.49 })
}

function noboriMap() {
  return canvasMap(1536, 1536, (c, w, h) => {
    const rand = seeded(1241)
    ;[
      ['#b82821', '#fff4bd', '肉まん', 'ほかほか', '国産豚肉使用'],
      ['#074982', '#fff9dd', '珈琲', '挽きたて', 'AOBA CAFE'],
      ['#f9e2ac', '#ab2419', 'おでん', 'だし香る', 'あつあつ'],
      ['#197055', '#fdedcd', '新茶', '静岡県産', '香り限定'],
    ].forEach(([base, ink, writing, tag, foot], i) => {
      c.save()
      c.translate(i * 384, 0)
      c.rect(0, 0, 384, h)
      c.clip()
      rect(c, 0, 0, 384, h, base)
      for (let j = 0; j < 110; j++) {
        const x = rand() * 384,
          y = rand() * h
        c.save()
        c.translate(x, y)
        c.rotate(rand() * 2)
        rect(c, -4, -14, 11, rand() * 62, '#ffffff20')
        c.restore()
      }
      rect(c, 0, 0, 384, 16, ink)
      rect(c, 0, 29, 384, 5, ink)
      type(c, tag, 192, 127, 64, ink, 340, 900)
      rect(c, 49, 190, 286, 5, ink)
      writing.split('').forEach((s, j) => {
        c.save()
        c.translate(192, (i % 2 ? 387 : 348) + j * (i % 2 ? 339 : 250))
        c.rotate(-0.063 + 0.033 * j)
        type(c, s, 6, 8, i % 2 ? 301 : 241, '#15151944', 350, 900)
        type(c, s, 0, 0, i % 2 ? 301 : 241, ink, 350, 900, '"Hiragino Mincho ProN","Yu Mincho",serif')
        c.restore()
      })
      ellipse(c, 192, 1145, 156, 166, '#fff5d5')
      ellipse(c, 193, 1148, 142, 151, i === 0 ? '#e6934f' : '#d6b588')
      if (i % 2 === 0) {
        for (let a = 0; a < (i ? 3 : 1); a++) {
          const x = i ? 125 + 64 * a : 192,
            y = i ? 1080 + 65 * a : 1157
          ellipse(c, x, y, i ? 55 : 119, i ? 67 : 107, i ? '#b35f2a' : '#fff9e7')
          ellipse(c, x - 8, y - 19, i ? 47 : 109, i ? 42 : 78, i ? '#f2bf7d' : '#fffef6')
        }
      } else {
        ellipse(c, 192, 1226, 118, 34, '#e9dfc5')
        ellipse(c, 270, 1138, 41, 50, '#fafafa')
        ellipse(c, 270, 1138, 28, 37, '#bf9060')
        rect(c, 92, 1098, 181, 122, '#f8f4e7', 43)
        ellipse(c, 182, 1099, 93, 39, '#f9f7ed')
        ellipse(c, 182, 1097, 83, 30, i === 1 ? '#442c20' : '#688d38')
        type(c, 'AOBA', 183, 1168, 25, '#33525c', 115, 800)
      }
      rect(c, 0, 1369, 384, 167, ink)
      type(c, foot, 192, 1451, 51, base, 339, 900)
      c.restore()
      c.beginPath()
    })
  })
}

function flags(scene, out) {
  const b = createWorkshop(scene, 'Nobori')
  const { at, box, rod, patch, texture } = b
  const map = noboriMap()
  const cloth = texture(map, false, {
    roughness: 0.96,
    metalness: 0,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.18,
  })
  const breeze = { value: 0 }
  cloth.onBeforeCompile = (shader) => {
    shader.uniforms.noboriTime = breeze
    shader.vertexShader =
      'uniform float noboriTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float freeEdge=clamp((fract(uv.x*4.0)-.004)/.992,0.,1.)*(1.-uv.y);
      float phase=position.x*.83+position.y*2.75-noboriTime*2.04;
      float force=.72+.28*sin(noboriTime*.81+position.x);
      float gust=sin(phase)*.049+sin(phase*2.31-uv.x*31.)*.021;
      transformed.z+=freeEdge*gust*force;
      transformed.x-=freeEdge*gust*.31;
      transformed.y+=freeEdge*.011*cos(phase*1.47);
    `
      )
  }
  out.update = (t) => {
    breeze.value = t
  }
  const placements = [
    [-9.79, 1.198, 0.32, 1],
    [-4.86, 1.22, 0.604, 0],
    [4.98, 1.201, -0.39, 2],
    [9.35, 1.197, -0.69, 1],
    [-12.94, 7.49, 0.58, 3],
  ]
  for (const [x, z, yaw, i] of placements) {
    const ground = z > 1.65 ? 0 : 0.14
    at([x, ground, z], [0, yaw, 0], () => {
      box([0, 0.074, 0], [0.387, 0.148, 0.357], 0x9ea29e, 'matte', 0.036)
      box([0, 0.159, 0], [0.184, 0.064, 0.176], 0x7a8586, 'matte', 0.022)
      rod([0.12, 0.149, 0.095], [0.12, 0.171, 0.095], 0.026, 0x52677a, 'matte', 10)
      rod([0, 0.142, 0], [0, 2.638, 0], 0.016, white, 'enamel', 9, 0.011)
      rod([-0.031, 2.569, 0], [0.641, 2.569, 0], 0.008, chrome, 'enamel', 7)
      rod([0, 2.524, 0], [0, 2.625, 0], 0.019, 0x436c67, 'matte', 7)
      for (let j = 0; j < 6; j++) box([0.012, 0.79 + j * 0.335, 0], [0.058, 0.043, 0.029], white, 'matte')
      for (let j = 0; j < 3; j++) box([0.087 + j * 0.229, 2.542, 0], [0.038, 0.066, 0.019], white, 'matte')
      patch(
        13,
        22,
        (u, v) => {
          const w = (1 - v) * u
          return [
            0.036 + 0.538 * u - 0.059 * w * w,
            0.733 + 1.789 * v + 0.044 * w * Math.sin(10 * u + i),
            w * (0.205 + 0.059 * Math.sin(v * 7 + u * 13 + i)) +
              0.037 * u * Math.sin(u * 11 + v * 4 + i) * (1 - v),
          ]
        },
        0xffffff,
        cloth,
        [i * 0.25 + 0.001, 0.002, 0.248, 0.996]
      )
    })
    out.colliders.push({ x1: x - 0.195, x2: x + 0.195, z1: z - 0.177, z2: z + 0.177 })
  }
  b.finish()
  const contact = createWorkshop(scene, 'Pavement contact shadows')
  const stamp = contact.texture(
    canvasMap(96, 96, (c, w, h) => {
      const data = c.createImageData(w, h)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const u = Math.abs((2 * (x + 0.5)) / w - 1),
            v = Math.abs((2 * (y + 0.5)) / h - 1)
          const d = Math.hypot(Math.max(0, u - 0.35), Math.max(0, v - 0.35))
          const j = (x + y * w) * 4
          data.data[j + 3] = Math.round(255 * Math.pow(Math.max(0, 1 - d / 0.65), 1.8))
        }
      c.putImageData(data, 0, 0)
    }),
    true,
    { transparent: true, depthWrite: false, opacity: 0.62, side: T.FrontSide }
  )
  for (const [x, z, yaw] of placements)
    if (z < 1.65) {
      contact.at([x, 0.1417, z], [0, yaw, 0], () =>
        contact.face([0, 0, 0], 0.757, 0.684, stamp, 0xffffff, [-HALF, 0, 0])
      )
    }
  for (const x of [-8.56, -7.28]) {
    contact.face([x, 0.1416, 0.604], 1.76, 1.317, stamp, 0xffffff, [-HALF, 0, 0])
    for (const s of signs)
      contact.face([x + s * 0.39, 0.1417, 0.609], 0.767, 1.286, stamp, 0xffffff, [-HALF, 0, 0])
  }
  contact.finish().userData.noMirror = true
}

export function addStorefront(scene, out) {
  vending(scene, out)
  pylon(scene, out)
  flags(scene, out)
}
