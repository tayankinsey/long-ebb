# The Long Ebb

[![Competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![Rank](https://make.fun/badge/best-open-world-game-20261224-0000/tayankinsey/long-ebb/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![Reward](https://make.fun/badge/best-open-world-game-20261224-0000/tayankinsey/long-ebb/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Watch the wet sand and narrow foam line for the rising tide. The skiff leaves twin tracks on exposed flats and a spreading wake offshore. Shallow pools, shells and broken timbers mark the route.

The skiff carries one keeper and six measures of lamp oil. The town needs five lights. How many safe harbours can you afford to leave behind?

Serve `game/` with `python3 -m http.server 8257 --bind 127.0.0.1 --directory game` and open http://127.0.0.1:8257/ in desktop Chrome with WebGL 2. No install or build required. Third-party Three.js 0.180.0 lives under game/vendor with its MIT licence. Game code MIT.

Graphics detail is set in the title or pause menu. High renders at full resolution with shadows and every particle. Low renders at half resolution with no shadows, fewer particles and rocks, a coarser seabed mesh and a shorter reef view, so the game stays playable without a dedicated graphics card; Low is chosen automatically when no dedicated GPU is detected (software or integrated renderers) and the choice is remembered in the browser.

WASD moves, drag to look, Shift runs or trims, Space jumps or brakes, E interacts, Esc pauses. M opens a chart. Click several spots, M again then G to steer the plotted course; hold F to accelerate travel (including tides), right-click the chart to clear. Manual movement cancels steering. R returns you to safety at a time cost. The game autosaves in this browser.

Find a gold cache before you spend the last drop. Step off at each light. Align the Singer vane, climb Marigold's cargo in three steps, bring both white lenses to the coral stand, cross Bell Arch at low water, and sail the three gates in order before Needle Bank. Then reach Hollow Light and ignite it on foot.

To pack for evaluation, use Node 22.18+ and a fresh output folder: `MAKEFUN_OUTPUT_DIR=$(mktemp -d) node main.ts`. The vendored kit validates and embeds the four browser captures. No service worker, external data or server logic.
