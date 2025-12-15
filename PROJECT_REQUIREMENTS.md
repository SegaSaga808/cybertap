## Project Requirements and Setup

This project is a **Vite + React + TypeScript** app with **Tailwind CSS**, **shadcn/ui**, **Supabase**, and **React Router**.

### 1. Prerequisites

- **Node.js**: v18 or later (recommended: latest LTS)
- **npm**: v9+ (comes with Node)

### 2. Install Dependencies

From the project root, run:

```bash
npm install
```

This will install everything listed in `package.json`, including:

- React & tooling: `react`, `react-dom`, `react-router-dom`, `vite`, `@vitejs/plugin-react-swc`, `typescript`
- UI & styling: `tailwindcss`, `tailwindcss-animate`, `class-variance-authority`, `clsx`, `lucide-react`, `@radix-ui/*`, `shadcn`-style components
- Forms & validation: `react-hook-form`, `@hookform/resolvers`, `zod`
- Data & utilities: `@tanstack/react-query`, `date-fns`, `recharts`
- Backend integration: `@supabase/supabase-js`, `react-map-gl`, `mapbox-gl`

Dev tooling (installed automatically) includes ESLint, TypeScript, Tailwind, and PostCSS.

### 3. Environment Variables

Create a `.env` file (or `.env.local`) in the project root and add your Supabase credentials, for example:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

(Use the actual variable names your existing `supabase` client expects if they differ.)

If you use Mapbox or other external APIs, also add their keys here (e.g. `VITE_MAPBOX_TOKEN`).

### 4. Running the Project

Development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

### 5. Linting

To run ESLint:

```bash
npm run lint
```


