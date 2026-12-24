// Each cell spans 3.2 metres. North is -Z. @ starts looking north.
export const TILE = 3.2
export const levels = [
  {
    name: 'Frostgate',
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
      '##...#.......##.#####',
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
  e: { name: 'Dark elf', hp: 36, height: 1.65, radius: .38, speed: 2.4, damage: 8, rate: 1.7 },
  s: { name: 'Frostbite', hp: 68, height: 2.12, radius: .52, speed: 1.3, damage: 12, rate: 2.4 },
  n: { name: 'Tin guard', hp: 85, height: 2.25, radius: .46, speed: 1.55, damage: 6, rate: 1.95 },
  D: { name: 'Krampus', hp: 165, height: 2.95, radius: .66, speed: 2.05, damage: 17, rate: 2.2 },
}



