# Unfortunate Quotes

A privacy-first platform for sharing amusing quotes by public figures with anonymous reactions.

## Features

- 📱 Mobile-first responsive design
- 🔐 Google OAuth authentication for reactions only
- 👤 Anonymous reactions (no usernames exposed)
- 💫 Smooth animations and beautiful UI
- ⚡ Built with Next.js, TailwindCSS, and Supabase

## Setup

1. **Clone and Install**
   ```bash
   cd sake
   npm install
   ```

2. **Setup Supabase**
   - Create a new Supabase project
   - Run the SQL script in `supabase-setup.sql` in your Supabase SQL editor
   - Enable Google OAuth in Authentication > Providers
   - Set your site URL in Authentication > URL Configuration

3. **Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   Add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Database Schema

- **quotes**: Stores quote text, speaker, context, source, and year
- **reactions**: Anonymous reactions (unfortunate/heart) with user enforcement
- **quote_reaction_counts**: View for aggregated reaction counts
- **admin_users**: Optional table for restricting quote creation

## Deployment

### Netlify
1. Connect your GitHub repository
2. Set environment variables in Netlify dashboard
3. Deploy with these build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`

## Security Features

- Row Level Security (RLS) policies
- Anonymous reactions (no user data exposed)
- Rate limiting through unique constraints
- Admin-only quote creation (optional)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Deployment**: Netlify