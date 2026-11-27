# AEROVOYAGE — The World in Flight

An interactive 3D aviation and global travel web experience built with React, TypeScript, Three.js, and Tailwind CSS.

> **The world is waiting. Step aboard.**

## Features

- **Cinematic 3D Hero**: Real-time WebGL commercial twin-jet cruising above layered clouds with atmospheric twilight lighting, pointer parallax, and an immediate photographic backdrop fallback.
- **3D Aircraft Exterior Inspector**: Orbit, zoom, inspect 9 interactive structural hotspots (flight deck, radome, swept wings, winglets, turbofans, landing gear, empennage, plug doors, cargo hold), toggle landing gear and navigation beacons, switch between 5 custom liveries, and inspect fleet variants.
- **Enter the Aircraft (3D Interior)**: Explore the glass cockpit flight deck (PFD, ND, thrust levers), First Class suites, Business Class, Economy seating with clickable 3D seat selection, cabin mood lighting, and dynamic window vistas.
- **11-Stage Complete Flight Experience**: Continuous simulated flight from Airport Preparation, Boarding, Cabin Prep, Pushback, and Taxiing through Takeoff, Climbing, Cruising, Descent, Landing, and Arrival—with 7 camera perspectives, 4 weather/time presets, and opt-in procedural Web Audio cabin ambience.
- **Interactive 3D Globe & Route Map**: Rotate Earth, inspect 15 destinations across 7 regions, animate great-circle flight arcs with true Haversine distances, and try the Flight Route Challenge.
- **Global Destinations & Comparison**: Browse 15 global destinations, filter by region or travel style, compare destinations side by side, and save favorites locally.
- **Airport Journey & Travel Planner**: Step through a 7-stage international terminal walkthrough with a demonstration check-in pass and build/save validated travel itineraries in `localStorage`.

## Technologies

- **Frontend**: React 19, TypeScript, Vite
- **3D Graphics**: Three.js (`OrbitControls`, `RoomEnvironment`, `PMREMGenerator`, procedural PBR `CanvasTexture`, `InstancedMesh`, custom shaders)
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Audio**: Web Audio API procedural sound synthesizer (muted until explicitly enabled)

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Runs the Vite development server on port `3000`.

## Build & Type Check

```bash
npm run lint
npm run build
```

## Asset Attribution & 3D Model Note

- **3D Models & Textures**: All 3D aircraft airframes, cabin interiors, runway environments, and the Earth globe are procedurally constructed in code using Three.js (`LatheGeometry`, `ExtrudeGeometry`, `BufferGeometry`, and procedural `CanvasTexture` PBR maps) so the application loads reliably with zero external 3D asset network dependencies. The architecture in `src/three/aircraftBuilder.ts` can be swapped for external GLTF/GLB assets if desired.
- **Photography**: Editorial aviation, terminal, and destination images in `src/assets/images/` were generated locally for this project via AI Studio image generation tools. Destinations without bespoke photography use custom SVG/gradient aviation cartography fallbacks.
- **Audio**: All cabin ambience and chime effects are synthesized procedurally via the browser Web Audio API.

## Known Limitations & Disclosures

- Route distances use real Haversine great-circle calculations between published airport coordinates; flight durations, departure boards, and fare estimates are illustrative demonstration data only.
- Weather presets, flight stages, and aircraft positions are simulated visualizations—no live flight tracking, airline schedules, or ticket booking backends are connected.
- AEROVOYAGE is an independent portfolio showcase and has no official affiliation with any airline or aircraft manufacturer.

## Deployment

Build the static production bundle into `dist/` via `npm run build`, then serve `dist/` on any static host or Node.js web server.
