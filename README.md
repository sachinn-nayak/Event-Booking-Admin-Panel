# EventHub - Event Booking Admin Panel

A modern, production-ready admin panel for managing events built with Next.js 14+, TypeScript, Tailwind CSS, and Supabase.

![Next.js](https://img.shields.io/badge/Next.js-14+-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC?style=flat-square&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)

## Features

### Admin Dashboard
- 📊 Event statistics (Total, Upcoming, Past, Active events)
- 📅 Recent activity feed
- 🔐 Secure authentication with Supabase Auth

### Event Management
- ✅ Full CRUD operations for events
- 🖼️ Image upload to Supabase Storage
- 🏷️ Multi-select Categories, Venues & Organizers
- 🔗 BookMyShow integration links
- 📱 Responsive design (mobile & desktop)

### Additional Modules
- 📂 Categories management
- 📍 Venues management
- 👥 Organizers management
- 🔑 Forgot password / Reset password flow

### Public Pages
- 🌐 Public events listing
- 📆 Calendar view
- 📄 Event detail pages

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (Supabase)
- **ORM:** Prisma
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage
- **Validation:** Zod

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/event-booking.git
   cd event-booking
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # Database (Supabase PostgreSQL)
   DATABASE_URL=your_supabase_pooler_connection_string
   DIRECT_URL=your_supabase_direct_connection_string
   
   # App
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. **Set up the database**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

5. **Create Supabase Storage bucket**
   - Go to Supabase Dashboard → Storage
   - Create a bucket named `event-posters`
   - Set it to public

6. **Create an admin user**
   - Go to Supabase Dashboard → Authentication → Users
   - Create a new user with email/password
   - Add the same email to the `admins` table in the database

7. **Run the development server**
   ```bash
   npm run dev
   ```

8. Open [http://localhost:3000/admin](http://localhost:3000/admin) to access the admin panel.

## Project Structure

```
src/
├── app/
│   ├── admin/
│   │   ├── (authenticated)/    # Protected admin routes
│   │   │   ├── dashboard/
│   │   │   ├── events/
│   │   │   ├── categories/
│   │   │   ├── venues/
│   │   │   └── organizers/
│   │   ├── login/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── events/                 # Public events pages
│   └── page.tsx                # Homepage
├── components/
│   ├── admin/                  # Admin components
│   └── public/                 # Public components
├── lib/
│   ├── actions/                # Server actions
│   ├── supabase/               # Supabase clients
│   ├── prisma.ts               # Prisma client
│   └── utils.ts                # Utility functions
└── middleware.ts               # Auth middleware
```

## Database Schema

```prisma
model Event {
  id          String   @id @default(cuid())
  title       String
  shortDesc   String
  longDesc    String?
  date        DateTime
  startTime   String
  endTime     String
  location    String?
  bmsLink     String
  posterUrl   String?
  status      EventStatus @default(ACTIVE)
  categories  EventCategoryRelation[]
  venues      EventVenueRelation[]
  organizers  EventOrganizerRelation[]
}

model EventCategory {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?
}

model Venue {
  id       String  @id @default(cuid())
  name     String
  address  String?
  city     String?
  // ... more fields
}

model Organizer {
  id      String  @id @default(cuid())
  name    String
  email   String?
  phone   String?
  website String?
}
```

## Scripts

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint
npm run lint

# Prisma commands
npx prisma db push      # Push schema to database
npx prisma generate     # Generate Prisma client
npx prisma studio       # Open Prisma Studio
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `DATABASE_URL` | PostgreSQL connection string (pooler) |
| `DIRECT_URL` | PostgreSQL direct connection string |
| `NEXT_PUBLIC_SITE_URL` | Your site URL (for password reset) |

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Railway
- Render
- DigitalOcean App Platform
- AWS Amplify

## License

MIT License - feel free to use this project for your own purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using Next.js and Supabase
