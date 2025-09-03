# GoalTracker - Time Tracking and Goal Management Application

## Overview

GoalTracker is a comprehensive time tracking and goal management web application built with modern web technologies. The platform allows users to set and track daily, weekly, and monthly goals, monitor their progress through time sessions, compete with others on leaderboards, and analyze their productivity through detailed analytics. It's designed for students and professionals who want to track their study or work hours systematically.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built as a Single Page Application (SPA) using React with TypeScript. The architecture follows these key patterns:

- **Component Organization**: Uses a clean component structure with UI components from shadcn/ui library, custom business components, and page-level components
- **State Management**: Leverages TanStack Query (React Query) for server state management, providing caching, background updates, and optimistic updates
- **Routing**: Implements client-side routing using Wouter library for navigation between dashboard, goals, leaderboard, and analytics pages
- **Styling**: Uses Tailwind CSS with a comprehensive design system including CSS custom properties for theming and dark mode support
- **Form Handling**: Integrates React Hook Form with Zod validation for type-safe form management

### Backend Architecture
The server-side follows a REST API pattern built with Express.js:

- **API Structure**: RESTful endpoints organized by feature domains (auth, goals, timer, analytics, leaderboard)
- **Middleware Architecture**: Request logging, authentication middleware, and error handling with structured response patterns
- **Authentication Flow**: OpenID Connect integration with Replit's authentication service using Passport.js strategies
- **Session Management**: Server-side session storage using PostgreSQL with connect-pg-simple for persistence

### Database Design
Uses PostgreSQL with Drizzle ORM for type-safe database operations:

- **Schema Organization**: Centralized schema definitions with proper relations between users, goals, time sessions, and achievements
- **Data Models**: Comprehensive entities including users, goals (with daily/weekly/monthly types), time tracking sessions, achievements, and leaderboard data
- **Migration Strategy**: Database migrations managed through Drizzle Kit for version control of schema changes

### Authentication & Authorization
Implements OpenID Connect (OIDC) authentication:

- **Provider Integration**: Uses Replit's OIDC service for user authentication with automatic user provisioning
- **Session Security**: Secure session cookies with proper expiration and HTTPS requirements
- **Authorization Pattern**: Route-level protection with middleware that validates authentication state and redirects unauthenticated users

### Real-time Features
- **Timer Functionality**: Real-time timer tracking with start/stop/pause capabilities linked to specific goals
- **Progress Updates**: Live progress tracking with automatic calculation of completion percentages
- **Leaderboard Updates**: Periodic refresh of competitive rankings across different goal categories

### Data Analytics
- **Progress Tracking**: Daily, weekly, and monthly progress calculations with trend analysis
- **Achievement System**: Automated achievement unlocking based on user milestones and streaks
- **Leaderboard System**: Category-based competitive rankings with real-time updates

## External Dependencies

### Database & ORM
- **PostgreSQL**: Primary database with Neon serverless PostgreSQL for cloud deployment
- **Drizzle ORM**: Type-safe database toolkit for schema management and queries
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Authentication Service
- **Replit OIDC**: OpenID Connect provider for user authentication and identity management
- **Passport.js**: Authentication middleware with OpenID Connect strategy support

### Frontend Libraries
- **React**: Core frontend framework with TypeScript support
- **TanStack Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight client-side routing solution
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Radix UI**: Headless UI components for consistent, accessible interface elements
- **React Hook Form + Zod**: Form handling with schema validation

### Development & Build Tools
- **Vite**: Fast frontend build tool with hot module replacement
- **TypeScript**: Type-safe development environment across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx + tailwind-merge**: Conditional CSS class composition
- **Lucide React**: Icon library with consistent iconography
- **nanoid**: Unique ID generation for client-side operations