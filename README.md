# CleanCity

CleanCity is a community-driven smart waste management platform. Residents report waste hotspots in their neighborhood, volunteers ("eco-warriors") pick up nearby collection tasks, and everyone earns **CleanTokens** that can be redeemed for real rewards.

Created by **Bhavnish**.

## Features

- **Report Waste** — log a waste hotspot with location (GPS or manual), type, severity, description, and photo evidence. Earn CleanTokens instantly.
- **Collect Waste** — browse nearby open reports, filter by type/severity, accept a task, upload before/after photos, and mark it complete to earn tokens.
- **Dashboard** — a live view of your reports, waste collected, tokens earned, monthly goals, and environmental impact (CO₂ saved, water saved, landfill diverted), all computed from your real activity.
- **Rewards** — spend CleanTokens on real rewards, track your level and streak, and unlock achievements as you go.
- **Settings** — edit your profile, and control notification and privacy preferences.
- **Persistent data** — everything you do (reports, collections, redemptions, streaks) is saved to your browser's local storage, so your progress survives a refresh. No backend required.
- **Light/Dark mode** with a polished, animated UI.

## Tech Stack

- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) for the build tooling
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) for styling and components
- [React Router](https://reactrouter.com/) for client-side routing
- [TanStack Query](https://tanstack.com/query/latest) for async state
- Browser `localStorage` as the persistence layer (see `src/lib/store.ts`)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm

### Installation

```bash
# Clone the repository
git clone <YOUR_REPO_URL>
cd CleanCity-SIH

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:8080`.

### Build for production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  components/     Reusable UI components (Navbar, Footer, shadcn/ui primitives, etc.)
  hooks/          Custom hooks (toast, mobile detection)
  lib/            Shared app state/store and utilities
  pages/          Route-level pages (Home, Report, Collect, Dashboard, Rewards, Settings, About)
```

## License

This project is provided as-is for personal and educational use.
