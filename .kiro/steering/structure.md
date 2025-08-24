# Project Structure

## Root Directory Organization
```
├── app/                 # Next.js 13 App Router directory
├── components/          # Reusable React components
├── libs/               # Utility libraries and database connections
├── models/             # Mongoose database models
├── public/             # Static assets
└── [config files]      # Various configuration files
```

## App Directory (`/app/`)
- **page.jsx** - Home page (renders TopicList)
- **layout.js** - Root layout with Navbar, Sidebar, GithubCorner
- **globals.css** - Global styles
- **add-topic/** - Add topic page route
- **edit-topic/** - Edit topic page route  
- **api/** - API route handlers

## Components Directory (`/components/`)
All React components follow PascalCase naming:
- **TopicList.jsx** - Main list component (Server Component)
- **AddButton.jsx** - Add topic button
- **EditButton.jsx** - Edit topic button
- **RemoveButton.jsx** - Delete topic button
- **EditTopicForm.jsx** - Form for editing topics
- **Navbar.jsx** - Navigation component
- **Sidebar.jsx** - Sidebar component
- **GithubCorner.jsx** - GitHub corner link

## Models Directory (`/models/`)
- **topic.js** - Mongoose Topic model with title/description schema

## Libs Directory (`/libs/`)
- **mongodb.js** - MongoDB connection utility function

## Code Conventions
- Use JSX extension for React components
- Import comments organized as "Imports", "Component imports", "Dependency imports", "Style imports"
- Server Components used for data fetching
- Absolute imports using `@/` alias for components
- Tailwind classes for styling
- Environment variables for configuration