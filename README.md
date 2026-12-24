# Slay Bells

[Play on GitHub Pages](https://alphapolygon.github.io/santa/)

[![Slay Bells title screen with Frostgate in the background](docs/frostgate.png)](https://alphapolygon.github.io/santa/)

Santa descends into Frostgate with a brass hand cannon. Find the star key, raise the gate and reach the lift. The side chambers contain a double-barrel shotgun and supplies. To search for a secret, walk right up to a wall, face it and press E. There is no prompt for hidden doors.

In Bell Foundry, use the freight platform to reach the upper gallery. In Midnight Vault, defeat the crowned Krampus before boarding the last elevator. Weapons and supplies travel with you. Dying lets you restart the current level with the inventory you brought into it.

Leave the title screen idle for four seconds to watch a silent gameplay demo. Santa plays the opening fights on four floors, picks up their weapons and uses them. Click, tap or press Enter at any time to start or continue your own game. The demo has its own simulation and never saves progress.

## Campaign

| Floor | Name           | Route                                                            |
| ----- | -------------- | ---------------------------------------------------------------- |
| 01    | Frostgate      | Look for a way upstairs in the east wing.                        |
| 02    | Bell Foundry   | Call the freight lift to reach the counterweight room.           |
| 03    | Candle Crypt   | Search the east aisle, then climb the western stairs.            |
| 04    | Winter Garden  | Ride the western lift and cross to the other side of the garden. |
| 05    | Chainworks     | Look beyond the furnace stacks for a platform up to the catwalk. |
| 06    | Glass Bastion  | Take cover below the bridge and circle the high galleries.       |
| 07    | Black Choir    | Get the star in the west and the moon in the eastern belfry.     |
| 08    | Midnight Vault | Find the star in the high battery and take down Krampus.         |

![A bridge spans the nave of Black Choir](docs/choir.png)

## Controls

| Action                                 | Binding                      |
| -------------------------------------- | ---------------------------- |
| Start or resume                        | Click or Enter               |
| Move and strafe                        | WASD                         |
| Sprint                                 | Shift                        |
| Aim                                    | Mouse or arrow keys          |
| Fire                                   | Left button or Space         |
| Candy cane swipe                       | V or fire with empty weapons |
| Switch weapons                         | 1–6 or mouse wheel           |
| Use doors, secrets and lift            | E                            |
| View explored rooms                    | Hold Tab                     |
| Mute effects                           | M                            |
| Fullscreen                             | F                            |
| Pause and adjust settings              | Esc or P                     |
| Adjust settings while paused           | Arrow keys or pointer        |
| Retry or advance at the results screen | Click or Enter               |

If pointer capture is unavailable, hold the right mouse button and drag to turn. Use Page Up and Page Down to look vertically and Home to level the view. Press P or Esc to adjust difficulty, sensitivity, field of view, volume, inverted aim, movement effects and flash intensity. Hold Tab during play or while paused to see the map and your current objective.

### Checkpoints

Finishing a floor saves the next floor's starting inventory, kills, secrets and campaign time in this browser. Continue resumes from that entrance. Keys stay on their original floor. Mid-floor progress resets when you reload. To start over, choose New Game or press N on the Continue screen. The previous checkpoint remains until you finish another floor. Winning the last encounter and riding the final lift clears it. If browser storage is disabled, leave the tab open to keep playing.

On a touchscreen, rotate to landscape. Drag on the left to move, pushing farther to sprint. Drag on the right to aim or drag FIRE to aim while shooting. Hold MAP to see the areas you have explored.

## Weapons

Walk over a glowing weapon to pick it up. Your first pickup of each type equips it. Later copies add ammunition, and ammo boxes replenish all weapons you own. Use the number keys, mouse wheel or the touchscreen SWAP button. Pink marks on the explored map show weapons.

| Key | Weapon          | Attack                                                                             | Where to look                                 |
| --- | --------------- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| 1   | Jingle Gun      | Accurate single shots                                                              | Starting weapon                               |
| 2   | Yuleshot        | Nine pellets in a wide spread                                                      | Frostgate armory and later side rooms         |
| 3   | Peppermint Mill | Rapid candy rounds that ricochet once                                              | Frostgate central stairs or Chainworks        |
| 4   | Polar Lance     | Piercing ice shards freeze enemies for 1.6 seconds, briefly slowing the final boss | Bell Foundry freight lift or Glass Bastion    |
| 5   | Tinsel Coil     | Green lightning arcs to as many as three more visible enemies                      | Candle Crypt east aisle or Black Choir        |
| 6   | Starfall        | A firework mortar bursts into multicolored sparks and damages nearby enemies       | Winter Garden upper landing or Midnight Vault |

![A Starfall burst in the Winter Garden](docs/starfall.png)

## Combat and exploration

- Look for blue LIFT signs over freight platforms and green EXIT signs over floor exits. In the Midnight Vault, the red lock clears when Krampus falls.
- The Jingle Gun fires fast, accurate rounds. The Yuleshot fires a spread of nine pellets. Swing the candy cane to interrupt nearby enemies and conserve ammunition.
- Shoot a red skull parcel from cover. Either side can trigger a blast. Nearby enemies and Santa take damage if they have a clear line to the explosion.
- Collect the gold star key on each floor. Black Choir also requires a silver moon key. Collect the two in either order. The map shows supplies in blue, the exit lift in green and discovered secret passages in violet. Stripes mark stairs and paired amber lines mark balconies. Face a wall within one metre and use it to check for a secret.
- All eight floors have two hidden doors each. The first two levels include hidden staircases that loop from a lower room back to the central hall.

## New enemies

![The Ginger Bomber, Rimehart, Yule Witch and Bell Wraith side by side in a staging room](docs/monsters.png)

| Enemy         | Attack                                                                      | Counter                                                                 |
| ------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Ginger Bomber | Throws a cherry bomb at your position. It arcs down and explodes on impact. | Move away from the landing spot or get behind a wall.                   |
| Rimehart      | Lowers its antlers, then charges in a straight line.                        | Sidestep or interrupt it with the candy cane. Fire while it recovers.   |
| Yule Witch    | Sends a violet orb that tracks you for 1.45 seconds.                        | Strafe across its path or duck round a corner.                          |
| Bell Wraith   | Marks a circle and strikes after 1.1 seconds.                               | Leave the ring before the bar runs out, break sight or kill the caster. |

The Ginger Bomber, Rimehart and Yule Witch first appear in Frostgate. Bell Foundry introduces the Bell Wraith.

![Eight enemy animation sequences and Santa at five health levels](docs/animation.png)

[Download the transparent sprite atlas](docs/enemies.png). The eight enemy types have 13 original 64×64 frames each. Each row has four idle frames, four walking frames, two attack frames and three death frames. The last encounter gives Krampus a crown and a second attack phase.

## Level design

The character grids in `src/levels.js` define room layouts. Each cell is 3.2 metres wide. The `zones` rectangles specify floor heights, optional end heights, stair directions and ceiling heights. Each flight has eight risers. The renderer, collision detection, map and lighting volume share these heights.

| Symbol        | Object                                         |
| ------------- | ---------------------------------------------- |
| #, F, T, X    | Wall, furnace, pine, explosive parcel          |
| @, e, s, n, D | Santa, dark elf, Frostbite, tin guard, Krampus |
| k, G, S       | Star key, gate, secret wall                    |
| U, L          | Freight platform, exit lift                    |
| h, a, b, w    | Health, ammunition, armor, shotgun             |

## Run locally

Serve the repository over HTTP on localhost, for example with `python -m http.server 8080`. Open http://localhost:8080/. No build step or external assets are needed. The Three.js WebGPU renderer selects WebGL 2 on browsers without WebGPU.

Three.js r180 is vendored in `vendor/` under its MIT license. The textures, sprites, and weapon art are generated locally in JavaScript. The six sound effects in `effects/` were made with Sound. For development, run `npm ci`, then `node --test` for the simulations. With Chrome installed, `node tools/shot.mjs example play` captures the game while moving and firing.

The original floor grids are extended in `src/layouts.js`. This file also builds the five additional layouts from room, staircase and object coordinates. The raised firing positions in `src/balconies.js` have their own upper surfaces. The space below is traversable and protected from fire through the deck.

## 3D light transport

`src/fluence.js` adapts the supplied 2D emission and opacity calculation for a 3D dungeon. Each of six cube faces covers a pyramid of directions. The weight of a cell is its clipped rectangular solid angle. Together the faces cover 4π steradians on each shell.

A sparse CPU pass evaluates the pair-energy derivative directly from lit voxels. Transmission through the intervening segment is the product of the transmission terms in the bidirectional over operator. The implementation uses bounded discrete rays with averaged ties and a 14-voxel reach. This trades the original dense, multiscale tensor computation for a local approximation suitable for the static scene. The renderer samples warm and cold fluence from a trilinearly filtered 3D texture using world position and a normal bias. Door and freight platform transitions update the volume in a worker, with a synchronous fallback. Torch flicker and muzzle flash are separate shader terms.

The material shader in `src/materials.js` combines the volume with procedural noise and moving projectile lights. Its Three.js Shading Language implementation uses hashing and interpolation techniques from [shader-art-coding](https://github.com/gokayfem/shader-skills).

The simulation and rendered geometry share the opening height of each gate. The light worker takes four steps per opening to keep the volume updates bounded. Dynamic light slots follow the nearest hostile projectiles and briefly illuminate surfaces around an exploding parcel.

The shadow shader uses a small dynamic atlas for the six closest priority enemies. Their current animation masks are projected from a nearby lamp, projectile, blast or muzzle flash onto the receiving geometry. This is a bounded approximation for sprite characters. The volume handles static occlusion by walls, platforms and balconies. For active muzzle flashes and moving lights, the shader takes six visibility samples along the path through the volume. This softens shadow edges and can miss thin obstructions. Ice floors also sample a projection of the actual stained glass pattern.

## GitHub Pages

The published site serves the root of `main` directly. Keep `.nojekyll`, `index.html`, `src/`, `effects/` and `vendor/` together. All game paths are relative, including the module worker. The game supports the repository subpath and needs no server API.

## Browser checks

The screenshot tool starts a temporary server on the loopback interface and uses an installed Chrome. Captures go into the ignored `shots/` directory.

- `node tools/shot.mjs controls verify` checks sprinting, shooting, pause, resume, and a 4:3 automap view.
- `node tools/shot.mjs preview demo` waits for automatic play. Use `demoresume` for starting a clean game or `demosave` to check a checkpoint, all six slots and mouse wheel switching.
- `node tools/shot.mjs reload save` checks inventory after a reload. Use `node tools/shot.mjs restart restart` to verify New Game.
- `node tools/shot.mjs choir run 53 6 map` shows both keys and the explored route in Black Choir.
- `node tools/shot.mjs drag drag` exercises right-button aiming without pointer lock.
- `node tools/shot.mjs fallback gl` forces WebGL 2. Use `node tools/shot.mjs stages advance 7 gl` to check the level transitions and retry screen on that backend.
- `node tools/shot.mjs krampus run 49.8` replays the test route up to the encounter beyond the star gate.
- `node tools/shot.mjs stairs run 8.44 0 stairs` plays the alternative route into the cellar.
- `node tools/shot.mjs touch touch` checks two-finger movement, shooting and aiming in Chrome mobile emulation.
- `node tools/shot.mjs worker worker` verifies light transmission through a moving gate.
- `node tools/shot.mjs monsters run 0 0 lineup` stages the four new enemies side by side. Set the first number to 1.24 to check attack cues.
- `node tools/shot.mjs animation sprites` checks the animation frames and writes a transparent sprite atlas to `shots/enemies.png`.
- `node tools/shot.mjs published live` opens the public Pages site, walks and fires.
