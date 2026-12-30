// Four ways of painting the same place. scene = documented differences by year; paint = the hand.
const row = (a, b, d) => { const o = []; for (let s = a; s < b; s += d) o.push(+(s + Math.sin(s * 3.1) * 0.5).toFixed(2)); return o; };
export const ERAS = {
  impressionism: {
    scene: { year: 1886, spire: true, pontDouble: 'iron', hotelDieu: true, boxes: 'portable', charlemagne: true, bustle: 1, portTrees: [83, 91, 99], quayTrees: row(65, 254, 7), lamps: [87, 115, 143, 171, 199, 227] },
    paint: { build: { scale: 1 }, id: 1, sun: [0.34, -0.8, 1.25], jitter: 1.0, broken: 1.0, sat: 1.12, impasto: 1.0, weave: 0.5 },
  },
  realism: {
    scene: { year: 1860, spire: true, pontDouble: 'stone', hotelDieu: true, oldHospital: true, boxes: 'portable', crinoline: 1, bustle: 0, treeSize: 0.78, quayTrees: row(65, 254, 7), lamps: [87, 115, 143, 171, 199, 227], leaf: 0x6f7d3e },
    paint: { build: { scale: 0.7, cov: 0.95, aspect: 0.9, stroke: { sky: { L: 70, W: 26, brk: 0.12, val: 0.2, jit: 0.2 } } }, id: 0, sun: [0.62, -0.55, 0.52], jitter: 0.42, broken: 0.22, sat: 0.9, impasto: 0.35, weave: 0.8 },
  },
  'post-impressionism': {
    scene: { year: 1905, spire: true, pontDouble: 'iron', hotelDieu: true, boxes: 'fixed', charlemagne: true, bustle: 0.12, brim: 1.7, columns: [160.5, 236], quayTrees: [66, 73.5, 80, 87.4, 101, 129, 151, 172, 201, 230], portTrees: [83, 91, 99], lamps: [94, 122, 150, 178, 206, 234], leaf: 0x8f9a2c },
    paint: { build: { scale: 1.55, aspect: 0.72, cov: 1.15, stroke: { sky: { L: 84, W: 17, cov: 5.4, dirs: [['swirl', 1]], jit: 0.12, brk: 0.5, val: 0.9 }, pavement: { dirs: [['s', 0.7], ['t', 0.3]], jit: 0.1 } } }, id: 2, sun: [0.5, -0.7, 0.72], jitter: 0.6, broken: 1.2, sat: 1.28, impasto: 1.7, weave: 0.35 },
  },
  modernism: {
    scene: { year: 1914, spire: true, pontDouble: 'iron', hotelDieu: false, boxes: 'fixed', charlemagne: true, bustle: 0, slim: 1, brim: 1.35, columns: [160.5, 236], motor: true, tram: true, quayTrees: [66, 73.5, 80, 87.4, 101, 129, 151, 172, 201, 230], portTrees: [83, 91, 99], lamps: [94, 122, 150, 178, 206, 234], leaf: 0x3f8a5a },
    // Flat planes and few colours: long quiet strokes in the sky and on the ground, small ones only where people and pictures need to stay legible.
    paint: { build: { scale: 1.9, aspect: 1.6, cov: 1.15, smallScale: 0.72, stroke: {
      sky: { L: 150, W: 34, cov: 6.5, brk: 0.04, val: 0.25, jit: 0.1 }, pavement: { L: 34, W: 9, dirs: [['s', 1]], jit: 0.08, grow: 0.5, brk: 0.15, val: 0.35 }, road: { dirs: [['s', 1]], jit: 0.08, brk: 0.15 }, parapet: { L: 24, W: 6, brk: 0.12, val: 0.3 },
      figure: { L: 6.5, W: 2.4, jit: 0.12, brk: 0.08, val: 0.3 }, horse: { L: 6.5, W: 2.4, jit: 0.12, brk: 0.08, val: 0.3 }, 'stall-box': { L: 11, W: 3, jit: 0.05, brk: 0.1, val: 0.3, grow: 0.3 }, 'stall-pictures': { L: 7, W: 2.4, jit: 0.1, brk: 0.08, val: 0.3 }, 'stall-goods': { L: 6, W: 2.2, jit: 0.08, brk: 0.1, val: 0.3 }, easel: { L: 10, W: 2, brk: 0.05 } } },
      id: 3, sun: [0.2, -0.75, 0.95], jitter: 0.1, broken: 0.16, sat: 1.3, impasto: 0.5, weave: 0.25 },
  },
};
