# SaaSFlow - Multi-Tenant SaaS Management Platform

## Project Overview

SaaSFlow is a scalable, modern multi-tenant SaaS frontend application built with Next.js, React, and TypeScript. The platform delivers a multi-role portal designed for enterprise SaaS architectures, supporting Super Admin, Tenant Administrator, and Standard User roles.

The application incorporates complete authentication workflows, organization and team collaboration features, project management modules, subscription tier governance, resource quota monitoring, and data visualization dashboards.

## Key Features

### Role Based Access Control

* **Super Admin Portal**: Platform analytics, subscription plan setup, global project monitoring, tenant and user administration, and system configurations.
* **Tenant Admin Portal**: Organization project workspaces, team member invitations and management, subscription tier oversight, resource usage tracking, and company settings.
* **User Portal**: Personal and assigned project boards, task tracking, and personal profile management.

### Authentication and Security

* Email and password authentication with JWT authorization.
* Cookie-based session storage (`accessToken` & `refreshToken`) with Next.js Server Actions.
* User account registration and email verification flows.
* Password recovery and password reset mechanisms.
* Protected dashboard routes with Next.js Edge Middleware (`src/middleware.ts`) validating roles and preventing unauthorized access.

### Operations and Management

* **Project Management**: Project creation, status tracking, member assignment, progress updates, activity timeline logs, and detailed inspection dialogs.
* **Team and User Administration**: Member invitations, status controls (active/blocked), role assignments, and profile management.
* **Plan and Subscription Control**: Tier features, pricing configurations, feature toggles, and active plan quota enforcement.
* **Analytics and Resource Tracking**: Visual performance metrics using charts, status indicators, and resource quota meters.

## Technology Stack

### Frontend Architecture

* **Next.js 15**: Server Components and Server Actions architecture using App Router.
* **React 19**: Modern declarative UI library.
* **TypeScript**: Static typing and interface contracts across all layers.

### Styling and User Interface

* **Tailwind CSS**: Utility-first styling framework with CSS variables.
* **Radix UI**: Accessible, unstyled component primitives including dialogs, dropdowns, tooltips, select menus, and accordions.
* **Lucide React and React Icons**: Component-based vector icons.
* **Sonner**: Toast notifications for user actions and API responses.

### State and Form Management

* **React Auth Context**: Centralized session and authentication state with synchronized cookie & local storage.
* **Redux Toolkit and Redux Persist**: State management infrastructure.
* **React Hook Form**: Performant form handling.
* **Zod**: Schema validation for inputs and requests.

### Data Visualization and Table Management

* **TanStack Table**: Headless data table architecture for filtering, sorting, and pagination.
* **Recharts**: Charting library for analytics and dashboard visualization.

### Networking and API Communication

* **Next.js Server Actions & Native Fetch**: Modular server-side API services utilizing Next.js `fetch` caching and tag-based on-demand revalidation (`revalidateTag`).
* **Next.js Cookies (`next/headers`)**: Secure server-side cookie management for access tokens.
* **JWT Decode**: Server-side and client-side token payload decoding.

## Folder Structure

```
task-frontend/
  public/
    Static assets and branding resources
  src/
    app/
      (auth)/
        forget-password/
        login/
        reset-password/
        signup/
        verify-email/
      (dashboard)/
        admin/
          plans/
          projects/
          settings/
          tenants-users/
        tenant/
          projects/
          settings/
          subscription/
          team/
        user/
          projects/
          settings/
      globals.css
      layout.tsx
      not-found.tsx
      page.tsx
    components/
      layout/
        dashboard-header.tsx
        dashboard-sidebar.tsx
      shared/
        demo-accounts-banner.tsx
        logo.tsx
        page-header.tsx
        project-details-dialog.tsx
        quota-meter.tsx
        stat-card.tsx
        status-badge.tsx
        user-details-dialog.tsx
      ui/
    hooks/
    lib/
      auth-context.tsx
      constants.ts
      utils.ts
    middleware.ts
    providers/
      Providers.tsx
    services/
      Analytics/
        index.ts
      Auth/
        index.ts
      Project/
        index.ts
      Subscription/
        index.ts
      User/
        index.ts
      index.ts
    types/
  .env.example
  components.json
  eslint.config.mjs
  next.config.ts
  package.json
  postcss.config.mjs
  tsconfig.json
  README.md
```

## Installation Guideline

### Prerequisites

* Node.js version 18.18.0 or higher
* npm, yarn, or pnpm package manager
* Running instance of the SaaSFlow backend service

### Step 1: Clone the Repository

```bash
git clone https://github.com/Emam-Bokhari/softlligence-frontend-task.git
cd softlligence-frontend-task
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory by duplicating `.env.example`:

```bash
cp .env.example .env
```

Open `.env` and configure your backend endpoint:

```env
NEXT_PUBLIC_BASE_API=http://localhost:5000/api/v1
```

For production deployment, update the variable to your live backend endpoint:

```env
NEXT_PUBLIC_BASE_API=https://your-production-backend.com/api/v1
```

### Step 4: Run the Development Server

```bash
npm run dev
```

The application will be accessible at:

```
http://localhost:3000
```

### Step 5: Build for Production

To create an optimized production build:

```bash
npm run build
```

To run the production build locally:

```bash
npm run start
```

## Available Scripts

* `npm run dev`: Starts the Next.js development server with hot reloading.
* `npm run build`: Generates the production build.
* `npm run start`: Runs the built application in production mode.
* `npm run lint`: Runs ESLint checks across the codebase.

## Demo Accounts

For demonstration and testing purposes, pre-configured accounts can be used:

* **Super Admin**:
  * Email: `admin@gmail.com`
  * Password: `Admin@123`
  * Route: `/admin`

* **Tenant Admin (1)**:
  * Email: `moshfiqurrahman16@gmail.com`
  * Password: `hello@123`
  * Route: `/tenant`

* **Tenant Admin (2)**:
  * Email: `moshfiqurrahman37@gmail.com`
  * Password: `Password123!`
  * Route: `/tenant`

* **Team Member**:
  * Email: `studentemam@gmail.com`
  * Password: `team@123`
  * Route: `/user`

## API Services Architecture

The application adopts a modular, Server-Action-driven architecture inspired by the BornoBihar pattern located in `src/services/`. Key architectural features include:

* **Domain-Driven Modular Folders**: Each entity has its own dedicated directory with an `index.ts` containing Server Actions (`"use server"`).
  * `Auth/index.ts`: Handles login, registration, email verification, password reset, token decoding (`getCurrentUser`), and cookie management (`logoutFromCookie`).
  * `Project/index.ts`: Handles CRUD operations for workspace projects, progress tracking, and activity audit logs with `revalidateTag("PROJECT")`.
  * `User/index.ts`: Manages team member creation, user status updates, subscription assignments, and profile updates with `revalidateTag("USER")`.
  * `Subscription/index.ts`: Handles tier plans, plan purchases, usage metrics (`/my-plan`), and feature toggling with `revalidateTag("SUBSCRIPTION")`.
  * `Analytics/index.ts`: Retrieves platform overview stats for Super Admin, Tenant Admin, and Team Members.
* **Server-Side Cookie Management**: Seamlessly extracts and passes `accessToken` via `cookies()` from `next/headers` using standard `Authorization: Bearer <token>` headers.
* **Tag-Based Cache Invalidation**: Employs Next.js `revalidateTag` on all create/update/delete mutations to ensure cached data stays synchronized across server and client components.
* **Role-Based Edge Route Protection**: Next.js Middleware (`src/middleware.ts`) automatically validates user tokens and roles directly from cookies, guarding `/admin`, `/tenant`, and `/user` dashboards.

## Contact Information

* Developer: Moshfiqur Rahman
* Email: moshfiqurrahman37@gmail.com
* GitHub: https://github.com/Emam-Bokhari
* Repository: https://github.com/Emam-Bokhari/softlligence-frontend-task
* LinkedIn: https://www.linkedin.com/in/moshfiqurrahman37
