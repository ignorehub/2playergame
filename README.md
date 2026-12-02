# Cyber Vault Infiltration

A 2-player local co-op web game where two cyber-agents must infiltrate a high-security vault, disabling laser grids and moving bridges for each other to reach the extraction portal together.

## Game Concept

**Theme:** Two cyber-agents infiltrate a high-security vault, disabling laser grids (pressure plates), moving bridges (gates), and coordinating through timed switches and movable blocks to reach the extraction portal together.

**Controls:**
- **Player 1 (Green Agent):** `W` `A` `S` `D` keys
- **Player 2 (Blue Agent):** Arrow keys (`↑` `↓` `←` `→`)

**Co-op Mechanics:**
- Pressure plates: One player holds a plate to open gates for the other
- Switches: Step on a switch to open gates (some are timed)
- Movable blocks: Push blocks to create paths or block hazards
- Both players must reach the exit to complete a level

**Levels:**
1. **Training Facility** - Introduction to pressure plates and gates
2. **Security Corridor** - Switches, timed switches, and hazards
3. **Vault Core** - Complex puzzles with movable blocks, multiple pressure plates, and hazards

## Tech Stack

- **Vite** + **TypeScript** + **HTML5 Canvas**
- **Vitest** for unit tests
- **Playwright** for E2E tests
- 100% client-side (no backend required)

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit tests
npm test

# Run E2E tests (requires preview server)
npm run build
npm run preview &
npx playwright test

# Type check
npm run typecheck
```

## Deployment

### Vercel (Recommended)

1. Push this repository to GitHub
2. Import the project in Vercel
3. Vercel will auto-detect Vite and configure:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Deploy!

The `vercel.json` includes strict security headers:
- Content-Security-Policy
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy
- Cross-Origin-Opener-Policy: same-origin
- Cross-Origin-Resource-Policy: same-origin

### Cloudflare Pages

1. Push to GitHub
2. In Cloudflare Pages, create a new project
3. Connect your GitHub repository
4. Configure:
   - Build command: `npm run build`
   - Build output directory: `dist`
5. The `_headers` file in `public/` will be used for security headers

### Netlify

1. Push to GitHub
2. In Netlify, create a new site from Git
3. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add a `_headers` file to `public/` (same as Cloudflare) or configure headers in `netlify.toml`

### Static Hosting (Any)

The `dist/` folder contains pure static files. Upload to any static host:
- GitHub Pages
- Surge.sh
- Firebase Hosting
- AWS S3 + CloudFront
- etc.

## Project Structure

```
src/
├── engine/          # Game engine (GameEngine, physics, state machine)
├── entities/        # Game entities (Player, Gate, Switch, PressurePlate, etc.)
├── levels/          # Level data and loader
├── rendering/       # Canvas renderer
├── input/           # Input manager
├── utils/           # Utility functions
├── types/           # TypeScript type definitions
└── main.ts          # Entry point

tests/
├── unit/            # Vitest unit tests
└── e2e/             # Playwright E2E tests

public/
├── _headers         # Security headers for Cloudflare/Netlify
└── robots.txt
```

## Security Features

- No secrets, API keys, or sensitive data in codebase
- Strict CSP preventing XSS
- Security headers on all responses
- No `innerHTML` or `eval` usage
- Input sanitization
- `preventDefault()` on arrow keys and space to prevent browser scrolling

## Testing

### Unit Tests (Vitest)
```bash
npm test           # Run once
npm run test:watch # Watch mode
```

Covers:
- Entity behavior (Player, Gate, Switch, PressurePlate, MovableBlock, Exit, Hazard)
- Utility functions (collision, grid conversion, clamping, etc.)
- Game engine (level loading, input handling, collision detection, co-op mechanics, level completion, hazard damage)

### E2E Tests (Playwright)
```bash
npm run build
npm run preview &
npx playwright test
```

Covers:
- Game loading and menu
- Player movement (WASD + Arrow keys)
- Simultaneous two-player input
- Level restart (R key)
- Pause/resume (Space/Escape)
- Level selection (number keys)
- Browser scroll prevention
- Responsive design (mobile, tablet)
- Accessibility (reduced motion)

## License

MIT