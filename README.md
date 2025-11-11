# EzTrip Frontend

A modern React application for trip management built with TypeScript and Vite.

## Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 7
- **Language**: TypeScript 5.9
- **Routing**: TanStack Router (type-safe routing)
- **State Management**: 
  - Zustand (global state)
  - TanStack Query (server state)
- **Styling**: 
  - TailwindCSS 4
  - Class Variance Authority (component variants)
  - tailwind-merge (class merging utilities)
- **Internationalization**: i18next
- **HTTP Client**: Axios
- **Code Quality**:
  - Biome (linting and formatting)
  - TypeScript strict mode

## Architecture & Patterns

### MVVM Pattern
The project follows the Model-View-ViewModel pattern:
- **Model**: Data and business logic
- **View**: Pure presentational components
- **ViewModel**: State management and business logic that connects Model and View

Example structure in `pages/auth/login`:
```
login/
  ├── page.model.ts    # Data models and business logic
  ├── page.tsx         # ViewModel component
  └── page.view.tsx    # Pure presentational component
```

### Project Structure

```
src/
├── components/        # Shared UI components
├── i18n/             # Internationalization files
├── lib/              # Core configurations and utilities
├── pages/            # Application routes and pages
├── services/         # API and external services
├── stores/           # Global state management
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

#### Key Files & Directories

- `routes.tsx`: Application routing configuration
- `root-component.tsx`: Root React component
- `services/http-client.ts`: Axios configuration and interceptors
- `lib/query-client.ts`: TanStack Query configuration
- `lib/i18n.ts`: i18next setup and configuration

### Styling System

The project uses a modern styling approach with:

1. **TailwindCSS**
   - Utility-first CSS framework
   - Custom configurations in `tailwind.config.js`
   - Responsive design utilities

2. **Component Styling**
   - Using `class-variance-authority` for component variants
   - `tailwind-merge` for class conflicts resolution
   - Type-safe component styling

### Development Tools

- **Development Server**: `pnpm dev`
- **Type Checking**: `pnpm check-types`
- **Code Formatting**: `pnpm format`
- **Linting**: `pnpm lint`
- **Production Build**: `pnpm build`

### Best Practices

1. **Type Safety**
   - Strict TypeScript configuration
   - Type-safe routing with TanStack Router
   - Type-safe translations

2. **Code Organization**
   - Feature-based folder structure
   - Clear separation of concerns (MVVM)
   - Shared components and utilities

3. **State Management**
   - Server state with TanStack Query
   - Global state with Zustand
   - Component-level state with React hooks

4. **Performance**
   - Code splitting by routes
   - Optimized builds with Vite
   - React Query caching

## Getting Started

1. Install dependencies:
```bash
pnpm install
```

2. Copy ```.env.example```, paste and rename it to ```.env```

3. Start development server:
```bash
pnpm dev
```

4. Build for production:
```bash
pnpm build
```

## Development Guidelines

1. **Naming Conventions**
   - Components: PascalCase
   - Files: kebab-case
   - Variables/Functions: camelCase

2. **Code Style**
   - Follow Biome's formatting rules
   - Use TypeScript strict mode
   - Document complex logic

3. **Component Structure**
   - Follow MVVM pattern for pages
   - Keep components focused and reusable
   - Use TypeScript interfaces for props

4. **State Management**
   - Use TanStack Query for API data
   - Zustand for global UI state
   - React state for component-level state
