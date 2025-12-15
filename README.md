# CYBER-TAP

Cybercrime Awareness and Reporting Application for Zambia

## About

CYBER-TAP is a comprehensive digital platform designed to address the growing threat of cybercrime in Zambia. The platform empowers Zambian citizens with the knowledge and tools to protect themselves from cybercrime while providing a secure, accessible platform for reporting incidents and facilitating swift responses from relevant authorities.

## Features

- **Secure Incident Reporting**: Submit cybercrime reports securely with optional anonymity
- **Educational Resources**: Access comprehensive information about different types of cybercrimes, prevention tips, and best practices
- **Analytics Dashboard**: View cybercrime trends, incident statistics, and geographical distribution
- **Admin Dashboard**: Manage reported incidents, assign cases to investigators, and update incident statuses
- **Email Notifications**: Automatic email notifications when incident status changes
- **24/7 Availability**: Report incidents and access resources anytime, anywhere

## Technologies

This project is built with:

- **Vite** - Fast build tool and development server
- **TypeScript** - Type-safe JavaScript
- **React** - UI library
- **shadcn-ui** - High-quality component library
- **Tailwind CSS** - Utility-first CSS framework
- **Supabase** - Backend as a service (database, auth, storage)
- **Recharts** - Charting library for analytics
- **Mapbox GL** - Interactive maps for location selection

## Getting Started

### Prerequisites

- Node.js (v18 or higher) - [Install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
- npm or yarn

### Installation

```sh
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd Cyber-Tap

# Step 3: Install dependencies
npm install

# Step 4: Set up environment variables
# Create a .env file with your Supabase credentials:
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
# VITE_MAPBOX_TOKEN=your_mapbox_access_token (optional - for map features)

# Step 5: Run database migrations
# Apply migrations in supabase/migrations/ folder via Supabase dashboard

# Step 6: Start the development server
npm run dev
```

The application will be available at `http://localhost:8080`

## Project Structure

```
Cyber-Tap/
├── src/
│   ├── components/     # Reusable React components
│   ├── pages/          # Page components
│   ├── contexts/       # React contexts (Auth, etc.)
│   ├── hooks/          # Custom React hooks
│   ├── integrations/   # External service integrations (Supabase)
│   ├── i18n/           # Internationalization files
│   └── lib/            # Utility functions
├── supabase/
│   ├── functions/      # Edge functions
│   └── migrations/     # Database migrations
└── public/             # Static assets
```

## Deployment

### Build for Production

```sh
npm run build
```

### Deploy

You can deploy the built application to any static hosting service:

- **Vercel**: Connect your GitHub repository for automatic deployments
- **Netlify**: Deploy via drag-and-drop or Git integration
- **Supabase Hosting**: Built-in hosting for Supabase projects
- **Any static hosting**: Upload the `dist` folder after building

## Database Setup

1. Run all migrations in `supabase/migrations/` via Supabase SQL editor
2. Set up storage buckets: `evidence_uploads` and `user_avatars`
3. Configure Row Level Security policies (included in migrations)
4. Set up email service (Resend) and deploy edge function

## Admin Access

To grant admin access to a user:

```sql
UPDATE public."userProfile"
SET is_admin = TRUE
WHERE "UserID" = 'user-uuid-here';
```

## Environment Variables

Required environment variables:

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

Optional environment variables:

- `VITE_MAPBOX_TOKEN` - Mapbox access token for interactive map features on the report page
  - Get your free token at: https://account.mapbox.com/access-tokens/
  - Without this token, the location picker will fall back to a text input

For email notifications (Edge Function):

- `RESEND_API_KEY` - Resend API key for sending emails

## Contributing

This is a project for combating cybercrime in Zambia. Contributions and improvements are welcome.

## License

Copyright © 2024 CYBER-TAP. All rights reserved.

## Support

For inquiries, feedback, or support:
- Email: support@cybertap.zm
- Phone: +260 999 000 000

Emergency? Call 999 for immediate assistance.
