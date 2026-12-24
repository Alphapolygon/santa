# Slay Bells

[Play on GitHub Pages](https://alphapolygon.github.io/santa/)

Santa descends into Frostgate with a brass hand cannon. Find the star key, raise the gate and reach the lift. The side chambers contain a double-barrel shotgun and supplies. Look for an oddly lit section of wall.

## Controls

| Action | Binding |
| --- | --- |
| Start or resume | Click or Enter |
| Move and strafe | WASD |
| Sprint | Shift |
| Aim | Mouse or arrow keys |
| Fire | Left button or Space |
| Switch weapons | 1 and 2 |
| Use doors, secrets and lift | E |
| Pause | Esc or P |

If pointer capture is unavailable, hold the right mouse button and drag to turn. A desktop keyboard and mouse are recommended.

## Run locally

Serve the repository over HTTP on localhost, for example with `python -m http.server 8080`. Open http://localhost:8080/. No build step or external assets are needed. The Three.js WebGPU renderer selects WebGL 2 on browsers without WebGPU.

Three.js r180 is vendored in `vendor/` under its MIT license. The textures, sprites, and weapon art are generated locally in JavaScript. For development, run `npm ci`, then `node --test` for the simulations. With Chrome installed, `node tools/shot.mjs example play` captures the game while moving and firing.

