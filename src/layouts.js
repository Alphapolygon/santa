// Hand-authored floor plans. Rectangles are inclusive. Start with solid rock
// and cut rooms, flights, loops and secret passages in the listed order.
function plan(width, depth, base) {
  const cells = Array.from({ length: depth }, (_, j) =>
    Array.from({ length: width }, (_, i) => base.map?.[j]?.[i] ?? '#'),
  )
  const zones = [...(base.zones ?? [])]
  function fill(x, z, right, bottom, symbol) {
    for (let j = z; j <= bottom; j++) for (let i = x; i <= right; i++) cells[j][i] = symbol
  }
  function room(x, z, right, bottom, h = 0, ceiling = h + 4.8) {
    fill(x, z, right, bottom, '.')
    zones.push([x, z, right, bottom, h, h, null, ceiling])
  }
  function steps(x, z, right, bottom, from, to, dir, ceiling = Math.max(from, to) + 4.8) {
    fill(x, z, right, bottom, '.')
    zones.push([x, z, right, bottom, from, to, dir, ceiling])
  }
  function put(...objects) {
    for (const [x, z, id] of objects) cells[z][x] = id
  }
  function finish() {
    return { ...base, zones, map: cells.map((row) => row.join('')) }
  }
  return { room, steps, fill, put, finish }
}

// A second route through the eastern transept reaches the elevated choir.
// One exit returns straight to the armory below the original key chamber.
export function frostgate(base) {
  const { room, steps, put, finish } = plan(30, 18, base)
  room(19, 7, 20, 7, 1.2)
  steps(21, 7, 21, 7, 1.2, 2.4, 'E')
  room(22, 3, 28, 9, 2.4, 8.2)
  room(22, 12, 28, 15, 0, 6.6)
  room(19, 13, 21, 13)
  steps(24, 11, 26, 11, 0, 1.2, 'N', 6.6)
  steps(24, 10, 26, 10, 1.2, 2.4, 'N', 7)
  put(
    [10, 12, 'g'],
    [15, 11, 'r'],
    [17, 7, 'b'],
    [26, 4, 'k'],
    [23, 4, 'T'],
    [27, 4, 'T'],
    [24, 6, '#'],
    [26, 6, '#'],
    [25, 5, 'W'],
    [25, 8, 'e'],
    [23, 8, 'a'],
    [27, 8, 'X'],
    [27, 13, 's'],
    [23, 14, 'h'],
    [26, 14, 'X'],
  )
  return finish()
}

// The counterweight room can be approached from either end of the upper
// landing. The long lava gallery forms another loop in the eastern wing.
export function bellFoundry(base) {
  const { room, steps, put, finish } = plan(31, 22, base)
  room(1, 1, 7, 4, 1.2, 6)
  steps(3, 5, 3, 5, 2.4, 1.2, 'N')
  steps(5, 5, 5, 5, 2.4, 1.2, 'N')
  room(21, 8, 22, 8, -1.4)
  room(23, 5, 29, 9, -1.4, 5.6)
  room(21, 13, 22, 13)
  room(23, 11, 29, 16, 0, 6.6)
  steps(24, 10, 24, 10, 0, -1.4, 'N')
  steps(28, 10, 28, 10, 0, -1.4, 'N')
  put(
    [3, 7, 'h'],
    [3, 3, 'F'],
    [5, 3, 'F'],
    [6, 2, 'k'],
    [2, 2, 'X'],
    [4, 2, 'B'],
    [6, 4, 'a'],
    [27, 8, 'F'],
    [24, 7, 'n'],
    [28, 6, 'b'],
    [27, 6, 'a'],
    [25, 14, 'F'],
    [27, 14, 'F'],
    [26, 13, 'r'],
    [24, 15, 'X'],
    [28, 12, 'h'],
    [26, 15, 'w'],
  )
  const level = finish()
  level.balconies = [...base.balconies, [26, 11, 'S', 'g', 3.3]]
  return level
}

// A high battery on the east can be attacked up the stairs or via the
// narrow northern return. The western crypt supplies armor for the finale.
export function midnight(base) {
  const { room, steps, put, finish } = plan(34, 24, base)
  room(2, 2, 6, 5, 1.2, 6.8)
  steps(4, 6, 4, 6, 0, 1.2, 'N')
  room(23, 8, 25, 8, 2.4)
  room(26, 3, 32, 8, 2.4, 8.5)
  steps(27, 9, 27, 9, 1.2, 2.4, 'N', 7)
  steps(31, 9, 31, 9, 1.2, 2.4, 'N', 7)
  room(26, 10, 32, 15, 1.2, 7.4)
  room(23, 14, 25, 14, 1.2)
  put(
    [19, 8, 'a'],
    [30, 4, 'k'],
    [28, 6, '#'],
    [30, 6, '#'],
    [27, 4, 'a'],
    [31, 7, 'W'],
    [29, 6, 'X'],
    [28, 12, 'T'],
    [30, 12, 'T'],
    [29, 11, 'r'],
    [31, 14, 'h'],
    [27, 13, 'X'],
    [5, 3, 'w'],
    [3, 3, 'b'],
    [4, 4, 'D'],
  )
  const level = finish()
  level.balconies = [...base.balconies, [26, 5, 'E', 'B', 5.65], [32, 12, 'W', 'g', 4.45]]
  return level
}

// Two descending burial aisles surround the choir. The east staircase
// reaches the star reliquary, while the west climbs to the locked nave.
export function candleCrypt() {
  const { room, steps, fill, put, finish } = plan(33, 28, {
    name: 'Candle Crypt',
    rings: [
      [16, 22, 1.81, 2.95],
      [16, 17],
      [16, 13],
      [25, 17, 1.2],
      [27, 6],
      [5, 11],
      [13, 3],
    ],
    aisle: 16,
    theme: 'crypt',
    vaults: [[16, 20]],
    balconies: [
      [12, 23, 'E', 's', 3.45],
      [20, 23, 'W', 'e', 3.45],
      [16, 12, 'S', 'B', 4.65],
      [29, 7, 'W', 'n', 3.35],
    ],
  })
  room(12, 21, 20, 26, 0, 7.4)
  steps(14, 20, 18, 20, 0, 1.4, 'N', 7)
  room(12, 11, 20, 19, 1.4, 8.05)
  fill(14, 14, 14, 16, '#')
  fill(18, 14, 18, 16, '#')
  room(9, 18, 11, 18, 1.4)
  room(21, 18, 23, 18, 1.4)
  room(23, 14, 30, 21, 1.4, 6.6)
  steps(24, 13, 25, 13, 1.4, 0, 'N')
  steps(28, 13, 29, 13, 1.4, 0, 'N')
  room(23, 4, 30, 12, 0, 7.1)
  fill(26, 7, 27, 10, '#')
  room(23, 23, 29, 25, 0)
  room(21, 24, 22, 24, 0)
  steps(27, 22, 27, 22, 0, 1.4, 'N')
  room(2, 15, 8, 21, 1.4, 7)
  steps(4, 14, 6, 14, 1.4, 2.7, 'N')
  room(2, 6, 8, 13, 2.7, 8)
  room(5, 5, 5, 5, 2.7)
  room(3, 1, 18, 4, 2.7, 8)
  steps(12, 5, 14, 5, 2.7, 1.4, 'S')
  room(11, 6, 18, 8, 1.4, 7.2)
  room(7, 23, 10, 26, 0)
  room(11, 24, 11, 24)
  room(19, 5, 21, 6, 1.4)
  put(
    [16, 25, '@'],
    [16, 23, 'a'],
    [14, 22, 'T'],
    [18, 22, 'T'],
    [15, 18, 'e'],
    [17, 18, 'r'],
    [17, 15, 'X'],
    [16, 11, 'b'],
    [13, 14, 'w'],
    [5, 5, 'G'],
    [14, 7, 'L'],
    [19, 5, '#'],
    [19, 6, 'S'],
    [21, 5, 'h'],
    [11, 24, 'S'],
    [8, 24, 'b'],
    [8, 25, 'w'],
    [25, 16, 'T'],
    [28, 16, 'T'],
    [27, 17, 'W'],
    [29, 19, 'h'],
    [28, 20, 'X'],
    [24, 11, 'e'],
    [29, 10, 's'],
    [27, 5, 'k'],
    [24, 5, 'a'],
    [27, 23, 's'],
    [28, 24, 'h'],
    [6, 17, 'n'],
    [3, 20, 'h'],
    [4, 12, 'X'],
    [6, 9, 'g'],
    [3, 8, 'a'],
    [7, 7, 'T'],
    [8, 3, 'n'],
    [11, 2, 'X'],
    [13, 3, 'D'],
    [17, 3, 'h'],
    [11, 8, 'a'],
  )
  return finish()
}

// The lift in the west tower leads to a long, elevated winter garden.
// Come down the far staircase to reach the bell gate on the opposite side.
export function winterGarden() {
  const { room, steps, fill, put, finish } = plan(34, 28, {
    name: 'Winter Garden',
    theme: 'ice',
    aisle: 6,
    vaults: [
      [6, 18],
      [27, 10],
    ],
    balconies: [
      [3, 21, 'E', 'W', 3.3],
      [9, 21, 'W', 'e', 3.3],
      [15, 3, 'S', 'n', 5.65],
      [13, 15, 'E', 's', 2.2],
      [30, 22, 'W', 'n', 3.2],
    ],
  })
  room(2, 19, 10, 25, 0, 7.25)
  room(5, 18, 7, 18, 0, 6.6)
  room(3, 10, 9, 17, 0, 6.7)
  fill(5, 12, 5, 14, '#')
  fill(7, 12, 7, 14, '#')
  room(6, 9, 6, 9, 0, 7.3)
  room(2, 2, 9, 8, 2.4, 8)
  room(10, 5, 11, 5, 2.4)
  room(12, 3, 20, 8, 2.4, 8.5)
  room(21, 5, 22, 5, 2.4)
  room(23, 2, 31, 9, 2.4, 8.2)
  steps(25, 10, 29, 10, 2.4, 1.2, 'S', 7.4)
  room(24, 11, 30, 16, 1.2, 6.5)
  room(27, 17, 27, 17, 1.2)
  steps(27, 18, 27, 18, 1.2, 0, 'S')
  room(24, 19, 31, 25, 0, 7.5)
  // Recessed ice pond with four paths between the rows of trees.
  room(10, 15, 11, 15, 0)
  steps(12, 15, 12, 15, 0, -1.2, 'E')
  room(13, 12, 20, 20, -1.2, 5.6)
  steps(21, 15, 21, 15, -1.2, 0, 'E')
  steps(22, 15, 22, 15, 0, 1.2, 'E')
  room(23, 15, 23, 15, 1.2)
  room(11, 23, 15, 25)
  room(19, 22, 23, 24)
  for (const z of [13, 17, 19]) put([15, z, 'T'], [18, z, 'T'])
  put(
    [6, 24, '@'],
    [6, 22, 'a'],
    [4, 20, 'T'],
    [8, 20, 'T'],
    [5, 16, 'r'],
    [7, 16, 'X'],
    [4, 11, 'w'],
    [8, 11, 'h'],
    [6, 9, 'U'],
    [6, 6, 'e'],
    [4, 4, 'k'],
    [8, 3, 'b'],
    [3, 7, 'T'],
    [8, 7, 'T'],
    [13, 4, 'a'],
    [14, 6, 'X'],
    [17, 4, 'T'],
    [17, 6, 'T'],
    [19, 5, 'B'],
    [24, 7, 'h'],
    [25, 4, '#'],
    [29, 4, '#'],
    [27, 3, 'D'],
    [26, 8, 'g'],
    [28, 8, 'e'],
    [30, 6, 'X'],
    [26, 14, 's'],
    [29, 15, 'a'],
    [27, 17, 'G'],
    [27, 24, 'L'],
    [27, 22, 'D'],
    [25, 21, 'X'],
    [29, 20, 'T'],
    [17, 15, 'n'],
    [16, 19, 'b'],
    [14, 14, 'X'],
    [19, 14, 'e'],
    [11, 24, 'S'],
    [14, 23, 'w'],
    [23, 23, 'S'],
    [20, 23, 'h'],
  )
  // Only the inset wall opens into each cache.
  put([11, 23, '#'], [11, 25, '#'], [23, 22, '#'], [23, 24, '#'])
  return finish()
}

// The smelter forms a figure eight. West of the furnace stacks a moving
// platform returns to the high catwalk. East is a sunken casting trench.
export function chainworks() {
  const { room, steps, fill, put, finish } = plan(37, 30, {
    name: 'Chainworks',
    theme: 'forge',
    aisle: 18,
    bells: [
      [18, 23, 0.85],
      [8, 14, 0.62],
      [16, 8, 0.69],
      [30, 12, 1],
      [27, 24, 0.76],
    ],
    balconies: [
      [14, 23, 'E', 'e', 3.3],
      [22, 23, 'W', 'n', 3.3],
      [7, 10, 'S', 'g', 3.45],
      [28, 4, 'S', 'e', 5.64],
      [31, 22, 'W', 'n', 3.25],
    ],
  })
  room(13, 20, 23, 28, 0, 7.3)
  room(6, 23, 12, 24)
  room(2, 18, 9, 26, 0, 6.6)
  room(5, 16, 6, 17)
  room(2, 10, 10, 15, 0, 7.3)
  room(5, 9, 5, 9, 0, 7.2)
  room(1, 2, 9, 8, 2.4, 8.35)
  room(10, 4, 14, 5, 2.4)
  room(15, 2, 21, 9, 2.4, 7.9)
  steps(17, 10, 19, 10, 2.4, 1.2, 'S')
  room(14, 11, 22, 17, 1.2, 6)
  steps(18, 18, 18, 18, 1.2, 0, 'S')
  room(18, 19, 18, 19)
  room(11, 14, 12, 14)
  steps(13, 14, 13, 14, 0, 1.2, 'E')
  room(22, 5, 25, 5, 2.4)
  room(26, 3, 33, 8, 2.4, 8.45)
  steps(28, 9, 30, 9, 2.4, 1.2, 'S')
  steps(28, 10, 30, 10, 1.2, 0, 'S')
  room(26, 11, 34, 16, 0, 6.3)
  steps(28, 17, 28, 17, 0, -1.2, 'S')
  room(25, 18, 32, 19, -1.2)
  steps(26, 20, 26, 20, -1.2, 0, 'S')
  room(25, 21, 33, 26, 0, 7.3)

  room(9, 18, 11, 19)

  // Two store rooms accessible from the die-casting floor and from the west.
  room(33, 18, 35, 19, -1.2)
  put([33, 18, 'S'], [33, 19, '#'], [35, 19, 'b'], [9, 18, 'S'], [9, 19, '#'], [11, 19, 'h'])

  put(
    [18, 27, '@'],
    [16, 26, 'a'],
    [20, 26, 'h'],
    [16, 22, 'F'],
    [20, 22, 'F'],
    [16, 24, 'F'],
    [20, 24, 'F'],
    [18, 23, 'r'],
    [19, 23, 'X'],
    [14, 21, 'w'],
    [7, 22, 's'],
    [4, 20, 'X'],
    [4, 25, 'a'],
    [6, 20, 'F'],
    [4, 12, 'n'],
    [9, 13, 'h'],
    [6, 14, 'X'],
    [5, 9, 'U'],
    [5, 5, 's'],
    [3, 3, 'b'],
    [8, 4, 'X'],
    [7, 7, 'a'],
    [17, 5, 'n'],
    [20, 4, 'W'],
    [18, 3, 'k'],
    [16, 7, 'F'],
    [20, 7, 'F'],
    [17, 8, 'h'],
    [18, 13, 'D'],
    [16, 15, 'F'],
    [20, 15, 'F'],
    [15, 12, 'X'],
    [21, 16, 'a'],
    [24, 5, 'G'],
    [29, 7, 'n'],
    [32, 5, 'h'],
    [30, 12, 'B'],
    [27, 13, 'F'],
    [32, 13, 'F'],
    [31, 14, 'X'],
    [28, 16, 'a'],
    [30, 19, 'w'],
    [26, 23, 'D'],
    [29, 24, 'L'],
    [32, 25, 'a'],
    [27, 25, 'h'],
  )
  return finish()
}

// The high bridge crosses the entrance at right angles. From the north
// transept Santa doubles back through the sunken western aisles below it.
export function glassBastion() {
  const { room, steps, fill, put, finish } = plan(35, 32, {
    name: 'Glass Bastion',
    theme: 'ice',
    aisle: 26,
    balconies: [
      [26, 17, 'S', 'n', 3.65, 22.4, 2.7],
      [29, 8, 'W', 'B', 4.55],
      [12, 7, 'E', 'n', 4.75],
      [3, 15, 'E', 's', 2.45],
      [18, 26, 'W', 'e', 4.25],
    ],
    rings: [
      [26, 13, 1.56, 2.6],
      [6, 9, 1.5],
      [15, 26, 2, 2.6],
    ],
  })
  room(23, 11, 29, 25, 0, 8.35)
  steps(24, 10, 28, 10, 0, 1.3, 'N', 8.4)
  room(22, 2, 30, 9, 1.3, 8.25)
  room(19, 5, 21, 5, 1.3)
  room(12, 2, 18, 10, 1.3, 8.15)
  room(8, 7, 11, 7, 1.3)
  room(2, 4, 8, 11, 1.3, 7.35)
  steps(4, 12, 6, 12, 1.3, 0, 'S')
  steps(4, 13, 6, 13, 0, -1.2, 'S')
  room(3, 14, 9, 19, -1.2, 6)
  room(10, 16, 12, 16, -1.2)
  room(13, 13, 19, 19, -1.2, 5.6)
  steps(20, 16, 20, 16, -1.2, 0, 'E')
  room(21, 16, 22, 16)
  steps(6, 20, 6, 20, -1.2, 0, 'S')
  room(2, 21, 9, 28, 0, 6.6)
  steps(10, 25, 10, 25, 0, 1.25, 'E')
  room(11, 23, 19, 29, 1.25, 8)
  room(30, 21, 32, 23)
  room(19, 9, 21, 10, 1.3)
  put(
    [30, 21, '#'],
    [30, 22, 'S'],
    [30, 23, '#'],
    [32, 22, 'b'],
    [19, 9, 'S'],
    [19, 10, '#'],
    [21, 9, '#'],
    [21, 10, 'a'],
  )
  put(
    [26, 23, '@'],
    [26, 21, 'a'],
    [25, 19, 'W'],
    [27, 19, 'r'],
    [24, 16, 'T'],
    [28, 16, 'T'],
    [24, 13, 'X'],
    [27, 13, 's'],
    [24, 8, 'h'],
    [26, 6, 'n'],
    [28, 3, 'w'],
    [23, 3, 'X'],
    [14, 4, '#'],
    [16, 4, '#'],
    [14, 8, '#'],
    [16, 8, '#'],
    [15, 6, 'D'],
    [17, 9, 'h'],
    [13, 3, 'a'],
    [7, 6, 'n'],
    [4, 5, 'k'],
    [5, 10, 'X'],
    [3, 9, 'b'],
    [7, 15, 'T'],
    [5, 16, 's'],
    [8, 18, 'a'],
    [16, 16, 'e'],
    [15, 18, 'X'],
    [18, 14, 'w'],
    [14, 14, 'h'],
    [6, 21, 'G'],
    [5, 23, 'g'],
    [4, 26, 'X'],
    [7, 27, 'h'],
    [8, 25, 's'],
    [13, 27, 'T'],
    [16, 27, 'T'],
    [15, 25, 'D'],
    [17, 24, 'a'],
    [15, 29, 'L'],
  )
  return finish()
}

// Three linked naves. Side chapels lead to different levels of the
// sanctuary, with a second route down from the west organ loft.
export function blackChoir() {
  const { room, steps, fill, put, finish } = plan(39, 33, {
    name: 'Black Choir',
    theme: 'choir',
    moonLock: true,
    aisle: 19,
    vaults: [
      [19, 23],
      [19, 12],
    ],
    balconies: [
      [19, 26, 'S', 'B', 3.65, 22.4, 2.95],
      [16, 18, 'E', 's', 4.72],
      [22, 18, 'W', 'e', 4.72],
      [6, 12, 'S', 'W', 5.55],
      [31, 17, 'S', 'n', 3.48],
      [19, 4, 'S', 's', 5.9, 15.8, 2.7],
    ],
    rings: [
      [19, 24],
      [19, 19],
      [19, 14],
      [19, 7],
      [6, 16],
      [32, 20],
      [30, 7],
    ],
  })
  room(16, 24, 22, 31, 0, 8.35)
  steps(18, 23, 20, 23, 0, 1.25, 'N', 7.1)
  room(15, 13, 23, 22, 1.25, 8.6)
  steps(17, 12, 21, 12, 1.25, 2.5, 'N', 8.55)
  room(16, 10, 22, 11, 2.5, 8.7)
  room(19, 9, 19, 9, 2.5)
  room(15, 2, 23, 8, 2.5, 8.85)
  fill(17, 16, 17, 17, '#')
  fill(21, 16, 21, 17, '#')
  room(10, 28, 15, 28)
  room(2, 22, 9, 30, 0, 7.3)
  room(6, 21, 6, 21, 0, 7.8)
  room(2, 11, 10, 20, 2.4, 8.6)
  room(11, 14, 12, 14, 2.4)
  steps(13, 14, 13, 14, 2.4, 1.25, 'E')
  room(14, 14, 14, 14, 1.25)
  steps(5, 10, 7, 10, 2.4, 1.2, 'N')
  room(2, 3, 11, 9, 1.2, 7)
  room(24, 16, 25, 16, 1.25)
  steps(26, 16, 26, 16, 1.25, 0, 'E')
  room(27, 13, 35, 22, 0, 7)
  steps(30, 12, 32, 12, 0, 1.25, 'N')
  room(27, 3, 36, 11, 1.25, 7.85)
  room(31, 23, 31, 26)
  room(27, 27, 35, 30)
  room(23, 28, 26, 28)
  room(10, 24, 13, 25)
  room(24, 20, 26, 21, 1.25)
  put(
    [10, 24, '#'],
    [10, 25, 'S'],
    [13, 24, 'b'],
    [24, 20, 'S'],
    [24, 21, '#'],
    [26, 21, 'h'],
    [19, 30, '@'],
    [19, 28, 'a'],
    [18, 25, 'X'],
    [20, 25, 'g'],
    [18, 22, 'T'],
    [20, 22, 'T'],
    [19, 20, 'n'],
    [19, 16, 'X'],
    [20, 15, 's'],
    [22, 14, 'h'],
    [16, 21, 'a'],
    [19, 9, 'G'],
    [7, 27, 'n'],
    [4, 28, 'w'],
    [3, 24, 'X'],
    [6, 21, 'U'],
    [5, 19, 's'],
    [7, 17, 'h'],
    [5, 15, 'X'],
    [5, 8, 'T'],
    [7, 8, 'T'],
    [6, 6, 'D'],
    [4, 5, 'k'],
    [10, 5, 'b'],
    [9, 7, 'a'],
    [31, 19, 'T'],
    [34, 14, 'T'],
    [29, 16, 'n'],
    [32, 18, 'X'],
    [28, 21, 'a'],
    [34, 21, 'h'],
    [30, 8, 'D'],
    [31, 5, 'm'],
    [33, 6, 'B'],
    [35, 4, 'b'],
    [29, 5, 'X'],
    [34, 9, 'w'],
    [30, 28, 'r'],
    [33, 29, 'a'],
    [17, 7, 'n'],
    [21, 7, 'n'],
    [19, 5, 'D'],
    [22, 4, 'X'],
    [16, 4, 'h'],
    [20, 3, 'a'],
    [19, 2, 'L'],
  )
  return finish()
}
