// Linear-light multipliers. Keep the amber and blue fluence channels separate
// so pools of torchlight remain readable even at the edge of the fog.
const palettes = {
  Frostgate: [0x100b1b, 0.046, [0.092, 0.077, 0.19], [6.7, 2.06, 0.49], [0.39, 2.52, 5.25]],
  'Bell Foundry': [0x210f19, 0.046, [0.14, 0.085, 0.14], [6.1, 1.87, 0.35], [0.4, 2.5, 4.2]],
  'Candle Crypt': [0x170e20, 0.052, [0.115, 0.075, 0.165], [7.25, 2.9, 0.65], [0.74, 2.18, 5.68]],
  'Winter Garden': [0x072729, 0.045, [0.065, 0.145, 0.16], [6.1, 2.7, 0.74], [0.2, 3.8, 2.25]],
  Chainworks: [0x28121c, 0.056, [0.15, 0.077, 0.1], [7.08, 1.24, 0.19], [0.26, 1.97, 5.06]],
  'Glass Bastion': [0x161b48, 0.038, [0.074, 0.095, 0.25], [6.4, 2.04, 0.62], [0.55, 1.8, 6.1]],
  'Black Choir': [0x220b25, 0.049, [0.112, 0.058, 0.191], [7.24, 1.28, 0.44], [1.84, 0.77, 5.65]],
  'Midnight Vault': [0x16274a, 0.039, [0.092, 0.077, 0.19], [6.7, 2.06, 0.49], [0.39, 2.52, 5.25]],
}
export function palette(level) {
  const [fog, density, ambient, warm, cold] = palettes[level.name] ?? palettes.Frostgate
  return { fog, density, ambient, warm, cold }
}
