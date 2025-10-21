# Overview

This is a 3D noir-themed interactive web application built with React and Three.js. The project features a cinematic parking lot scene with vehicles, rendered in a dramatic black-and-white film noir aesthetic using custom post-processing shaders. The application combines a React-based frontend with an Express backend, using PostgreSQL for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**3D Rendering**: 
- Uses `@react-three/fiber` for declarative Three.js rendering in React
- `@react-three/drei` provides helper components for 3D scenes
- `@react-three/postprocessing` enables custom shader effects
- Custom GLSL shaders implement noir visual effects (black & white conversion, film grain, vignetting)

**Rationale**: React Three Fiber allows declarative 3D scene construction while maintaining React's component model. This makes the 3D content easier to manage and integrate with the rest of the application.

**UI Components**:
- Radix UI primitives for accessible, unstyled component foundations
- Tailwind CSS for styling with a custom design system
- Custom theme using CSS variables for colors and spacing

**State Management**:
- Zustand stores for game state and audio control
- TanStack Query for server state management and data fetching
- Component-level state with React hooks

**Alternatives Considered**: Redux was considered but rejected in favor of Zustand for its simpler API and smaller bundle size.

## Backend Architecture

**Framework**: Express.js running on Node.js with TypeScript.

**Server Structure**:
- Single entry point (`server/index.ts`) that configures middleware and routing
- Modular route registration system (`server/routes.ts`)
- Development mode uses Vite middleware for HMR (Hot Module Replacement)
- Production mode serves pre-built static assets

**Storage Layer**:
- Abstract storage interface (`IStorage`) defines CRUD operations
- In-memory implementation (`MemStorage`) for development/testing
- Designed to be swapped with database implementation for production

**Rationale**: The storage abstraction allows switching between in-memory and database persistence without changing application code. This facilitates testing and gradual migration to production infrastructure.

**Build Process**:
- Frontend: Vite bundles React application to static assets
- Backend: esbuild bundles server code to ESM format
- Separate build outputs (`dist/public` for frontend, `dist` for server)

## External Dependencies

**Database**: 
- Configured for PostgreSQL via Drizzle ORM
- Connection via `@neondatabase/serverless` driver
- Schema defined in `shared/schema.ts` using Drizzle's type-safe schema builder
- Database URL provided via `DATABASE_URL` environment variable

**ORM**: Drizzle Kit for schema management and migrations
- Push-based workflow (`db:push` command)
- Migration files generated in `./migrations` directory
- Type-safe query building with Zod schema validation

**Asset Loading**:
- GLTF/GLB 3D models loaded from `/models` directory
- Texture files loaded from `/textures` directory
- Vite configured to handle 3D model formats and audio files

**Fonts**: 
- Inter font family via `@fontsource/inter` package
- Custom font JSON for 3D text rendering (optional use case)

**Development Tools**:
- TypeScript for type safety across client and server
- Shared types defined in `shared` directory
- Path aliases (`@/` for client, `@shared/` for shared code)
- Runtime error overlay for development debugging

**Pros of Current Approach**:
- Type safety across full stack with shared schema definitions
- Fast development feedback with HMR
- Modular architecture allows independent scaling of components
- Storage abstraction enables flexible deployment options

**Cons**:
- In-memory storage not suitable for production
- Additional configuration needed for database provisioning
- Client-side 3D rendering requires modern browser with WebGL support