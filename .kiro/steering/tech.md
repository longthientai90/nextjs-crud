# Technology Stack

## Framework & Runtime
- **Next.js 13** - React framework with App Router
- **React 18** - Frontend library
- **Node.js** - Runtime environment

## Database & ODM
- **MongoDB** - NoSQL database
- **Mongoose 7.3.4** - MongoDB object modeling

## Styling & UI
- **Tailwind CSS 3.3.3** - Utility-first CSS framework
- **NextUI 1.0.0-beta.13** - React UI library
- **React Icons 4.10.1** - Icon library
- **Inter Font** - Google Font via next/font

## Development Tools
- **ESLint** - Code linting with Next.js config
- **PostCSS** - CSS processing
- **dotenv** - Environment variable management

## Common Commands

### Development
```bash
npm run dev          # Start development server on localhost:3000
npm run build        # Build production application
npm run start        # Start production server
npm run lint         # Run ESLint code analysis
```

### Environment Setup
- Requires `MONGODB_URI` environment variable in `.env`
- Requires `API_URL` environment variable for API calls

## Architecture Notes
- Uses Next.js 13 App Router (not Pages Router)
- Server Components for data fetching
- API routes in `/app/api/` directory
- MongoDB connection handled via custom utility function