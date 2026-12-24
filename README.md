# Slay Bells

[Play on GitHub Pages](https://alphapolygon.github.io/santa/)

Santa descends into Frostgate with a brass hand cannon. Find the star key, raise the gate and reach the lift. The side chambers contain a double-barrel shotgun and supplies. Look for an oddly lit section of wall.

In Bell Foundry, use the freight platform to reach the upper gallery. In Midnight Vault, defeat the crowned Krampus before boarding the last elevator. Weapons and supplies travel with you. Dying lets you restart the current level with the inventory you brought into it.

## Controls

| Action                                 | Binding                      |
| -------------------------------------- | ---------------------------- |
| Start or resume                        | Click or Enter               |
| Move and strafe                        | WASD                         |
| Sprint                                 | Shift                        |
| Aim                                    | Mouse or arrow keys          |
| Fire                                   | Left button or Space         |
| Candy cane swipe                       | V or fire with empty weapons |
| Switch weapons                         | 1 and 2 or mouse wheel       |
| Use doors, secrets and lift            | E                            |
| View explored rooms                    | Hold Tab                     |
| Mute effects                           | M                            |
| Fullscreen                             | F                            |
| Pause and adjust settings              | Esc or P                     |
| Adjust settings while paused           | Arrow keys or pointer        |
| Retry or advance at the results screen | Click or Enter               |

If pointer capture is unavailable, hold the right mouse button and drag to turn. A desktop keyboard and mouse are recommended.

## Run locally

Serve the repository over HTTP on localhost, for example with `python -m http.server 8080`. Open http://localhost:8080/. No build step or external assets are needed. The Three.js WebGPU renderer selects WebGL 2 on browsers without WebGPU.

Three.js r180 is vendored in `vendor/` under its MIT license. The textures, sprites, and weapon art are generated locally in JavaScript. The six sound effects in `effects/` were made with Sound. For development, run `npm ci`, then `node --test` for the simulations. With Chrome installed, `node tools/shot.mjs example play` captures the game while moving and firing.

## 3D light transport

`src/fluence.js` adapts the supplied 2D emission and opacity calculation for a 3D dungeon. Each of six cube faces covers a pyramid of directions. The weight of a cell is its clipped rectangular solid angle. Together the faces cover 4π steradians on each shell.

A sparse CPU pass evaluates the pair-energy derivative directly from lit voxels. Transmission through the intervening segment is the product of the transmission terms in the bidirectional over operator. The implementation uses bounded discrete rays with averaged ties and a 14-voxel reach. This trades the original dense, multiscale tensor computation for a local approximation suitable for the static scene. The renderer samples warm and cold fluence from a trilinearly filtered 3D texture using world position and a normal bias. Door and freight platform transitions update the volume in a worker, with a synchronous fallback. Torch flicker and muzzle flash are separate shader terms.

The material shader in `src/materials.js` combines the volume with procedural noise and moving projectile lights. Its Three.js Shading Language implementation uses hashing and interpolation techniques from [shader-art-coding](https://github.com/gokayfem/shader-skills).

## Browser checks

The screenshot tool starts a temporary server on the loopback interface and uses an installed Chrome. Captures go into the ignored `shots/` directory.

- `node tools/shot.mjs controls verify` checks sprinting, shooting, pause, resume, and a 4:3 automap view.
- `node tools/shot.mjs fallback gl` forces the WebGL 2 backend.
- `node tools/shot.mjs krampus run 32.11` replays the test route up to the encounter beyond the star gate.
