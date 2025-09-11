# Video link - https://youtu.be/pmvd3rQHi80

# RecipeApp - Full-Stack Recipe Management Platform

## Features

-   **User Authentication**: Secure account creation and login with JWT.
-   **Recipe Management**: Users can create, view, update, and delete their own recipes.
-   **Interactive UI**: Browse all recipes, view details, and manage your own collection.
-   **Advanced Search**: Debounced, real-time search for recipes by name, cuisine, or ingredients.
-   **Recipe Ratings**: Authenticated users can rate recipes from 1-5 stars.
-   **Image Uploads**: Users can upload photos for their recipes.
-   **Protected Routes**: Secure dashboard and editing pages using Next.js Middleware.

## Tech Stack

### Backend
-   **Framework**: [NestJS](https://nestjs.com/)
-   **Database**: [PostgreSQL](https://www.postgresql.org/)
-   **ORM**: [Prisma](https://www.prisma.io/)
-   **Authentication**: JWT (JSON Web Tokens) with Passport.js
-   **Validation**: `class-validator` & `class-transformer`

### Frontend
-   **Framework**: [Next.js](https://nextjs.org/) (App Router)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [Shadcn/ui](https://ui.shadcn.com/)
-   **State Management**: [TanStack Query (React Query)](https://tanstack.com/query/latest)
-   **Forms**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)

## Getting Started

### Prerequisites

-   Node.js (v18 or later)
-   npm or yarn
-   Docker and Docker Compose (for easy PostgreSQL setup)
-   A running PostgreSQL database instance.

### 1. Backend Setup (NestJS)

Clone the repository and navigate into the backend directory.

```bash
cd test_task_api

npm install
```

**Configure your `.env` file:**

Update the `DATABASE_URL` to point to your PostgreSQL instance and set a `JWT_SECRET`.
```env
# Example .env
DATABASE_URL="postgresql://user:password@localhost:5432/recipedb?schema=public"
JWT_SECRET="your-super-strong-jwt-secret"
```

**Run database migrations:**

This will create all the necessary tables in your database based on the Prisma schema.
```bash
npx prisma migrate dev
```

**Start the backend server:**
```bash
npm run start:dev
```
The backend API will be running on `http://localhost:3000`.

### 2. Frontend Setup (Next.js)

Open a new terminal, navigate into the frontend directory.

```bash
# Navigate to the frontend directory (assuming it's in a 'recipe-client' folder)
cd recipe-client

# Install dependencies
npm install

# Setup environment variables
# Create a .env.local file
touch .env.local
```

**Configure your `.env.local` file:**

This tells the frontend where to find the backend API.
```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Start the frontend development server:**
```bash
npm run dev
```
The frontend application will be running on `http://localhost:3001`.

## Project Structure

### Backend
```
src/
├── auth/          # Authentication logic (JWT, guards, strategies)
├── prisma/        # Prisma schema and generated client
├── recipes/       # Core module for recipe CRUD, ratings, etc.
│   ├── dto/       # Data Transfer Objects for validation
│   ├── recipes.controller.ts
│   └── recipes.service.ts
└── main.ts        # Application entry point
```

### Frontend
```
src/
├── app/           # Next.js App Router structure
│   ├── (public)/  # Publicly accessible pages (home, recipes/[id])
│   ├── i/         # Protected dashboard routes (my-recipes, create)
│   └── auth/      # Login/Register page
├── components/    # Reusable React components (Navbar, RecipeCard, UI)
├── context/       # Global React context (AuthContext)
├── hooks/         # Custom React hooks (useDebounce)
├── lib/           # Utility functions, API client, types
└── services/      # API service layers (auth.service, recipe.service)
```

## API Endpoints

All endpoints are prefixed with `/`.

### Auth
-   `POST /auth/register` - Create a new user account.
-   `POST /auth/login` - Log in and receive a JWT.
-   `GET /auth/profile` - (Protected) Get the current user's profile.

### Recipes
-   `POST /recipes` - (Protected) Create a new recipe.
-   `GET /recipes` - Get all public recipes.
    -   Query Params: `?q=<searchTerm>` for global search.
-   `GET /recipes/my-recipes` - (Protected) Get recipes created by the authenticated user.
-   `GET /recipes/:id` - Get a single recipe by its ID.
-   `PATCH /recipes/:id` - (Protected) Update a recipe owned by the user.
-   `DELETE /recipes/:id` - (Protected) Delete a recipe owned by the user.
-   `POST /recipes/:id/rate` - (Protected) Add or update a rating for a recipe.
