// Each cell spans 3.2 metres. North is -Z. @ starts looking north.
export const TILE = 3.2
export const levels = [
  {
    name: 'Frostgate',
    vaults: [[9, 10]],
    zones: [
      [6, 11, 12, 16, 0, 0, null, 5.6],
      [6, 10, 12, 10, 0, 1.4, 'N'],
      [6, 0, 12, 9, 1.4],
      [13, 10, 19, 10, 0, 1.2, 'N'],
      [13, 6, 19, 9, 1.2],
      [1, 9, 4, 9, 0, -1.2, 'N'],
      [1, 6, 4, 8, -1.2],
    ],
    map: [
      '#####################',
      '#########L###########',
      '#######.....#########',
      '#######.n...#########',
      '#######..D..#########',
      '#########G###########',
      '##...####.####.....##',
      '##.h.#.......#.a.k.##',
      '##...#.T...T.#..s..##',
      '###.##...s...##...###',
      '##...#.#...#.##.#####',
      '##.a...........n...##',
      '##.w.#.Te.eT.##....##',
      '######.......##..h.##',
      '#######.....#########',
      '##..bS...@...########',
      '##..a##.....#########',
      '#####################',
    ],
  },
]
export const enemies = {
  e: { name: 'Dark elf', hp: 36, height: 1.65, radius: 0.38, speed: 2.4, damage: 8, rate: 1.7 },
  s: { name: 'Frostbite', hp: 68, height: 2.12, radius: 0.52, speed: 1.3, damage: 12, rate: 2.4 },
  n: { name: 'Tin guard', hp: 85, height: 2.25, radius: 0.46, speed: 1.55, damage: 6, rate: 1.95 },
  D: { name: 'Krampus', hp: 165, height: 2.95, radius: 0.66, speed: 2.05, damage: 17, rate: 2.2 },
}
