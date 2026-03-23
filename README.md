# Accommodation - Enterprise Hospitality Platform

A comprehensive, enterprise-grade SaaS web application for the accommodation and hospitality domain. Built with modern technology stack for scalability, performance, and developer experience.

## Technology Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Zustand** - State management
- **TanStack React Query** - Server state management

### Backend
- **tRPC** - Type-safe RPC framework
- **Prisma** - Modern ORM
- **PostgreSQL** - Primary database
- **NextAuth.js v5** - Authentication solution
- **Zod** - Schema validation

### Development Tools
- **TypeScript** - Static type checking
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Vitest** - Unit testing
- **Testing Library** - Component testing
- **Docker** - Containerization

## Project Structure

```
accommodation-project/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── (auth)/              # Authentication routes (login, register)
│   │   ├── api/
│   │   │   └── trpc/            # tRPC API endpoints
│   │   ├── dashboard/           # Protected dashboard routes
│   │   ├── properties/          # Property browsing and details
│   │   ├── bookings/            # Booking management
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Landing page
│   │   └── globals.css          # Global styles
│   ├── components/
│   │   ├── ui/                  # Reusable UI components
│   │   ├── layout/              # Layout components (header, footer)
│   │   ├── properties/          # Property-related components
│   │   ├── bookings/            # Booking-related components
│   │   ├── dashboard/           # Dashboard components
│   │   └── providers.tsx        # App providers wrapper
│   ├── server/
│   │   ├── trpc.ts              # tRPC configuration
│   │   └── routers/             # tRPC routers
│   │       ├── property.ts
│   │       ├── booking.ts
│   │       ├── review.ts
│   │       └── _app.ts
│   ├── lib/
│   │   ├── utils.ts             # Utility functions
│   │   ├── prisma.ts            # Prisma client
│   │   ├── auth.ts              # NextAuth config
│   │   └── constants.ts         # App constants
│   ├── store/
│   │   └── use-search-store.ts  # Zustand search store
│   ├── types/
│   │   └── index.ts             # TypeScript type definitions
│   └── __tests__/               # Test files
├── prisma/
│   └── schema.prisma            # Database schema
├── public/                       # Static assets
├── .env.example                 # Environment variables template
├── tsconfig.json                # TypeScript configuration
├── next.config.ts               # Next.js configuration
├── tailwind.config.ts           # Tailwind CSS configuration
├── postcss.config.mjs           # PostCSS configuration
├── Dockerfile                   # Docker build configuration
├── docker-compose.yml           # Docker Compose setup
├── vitest.config.ts             # Vitest configuration
├── .eslintrc.json               # ESLint configuration
├── .prettierrc                  # Prettier configuration
└── package.json                 # Project dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+ (preferably 20)
- npm or yarn package manager
- PostgreSQL 14+ (or use Docker Compose)
- Docker (optional, for containerized setup)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd accommodation-project
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/accommodation_db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

4. **Set up the database**
```bash
npm run db:push
```

5. **Start the development server**
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Run tests
npm run test

# Database commands
npm run db:push      # Push schema changes to database
npm run db:migrate   # Create a migration
npm run db:studio    # Open Prisma Studio GUI
```

### Database Migrations

When you modify the Prisma schema, create a migration:

```bash
npm run db:migrate
```

This will:
1. Create a migration file
2. Apply it to your database
3. Regenerate Prisma client

## Docker Setup

### Using Docker Compose (Recommended)

```bash
# Start all services (PostgreSQL, Redis, App)
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f app
```

The application will be available at `http://localhost:3000`

### Building Docker Image

```bash
# Build the image
docker build -t accommodation-app:latest .

# Run the container
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e NEXTAUTH_SECRET="your-secret" \
  accommodation-app:latest
```

## API Documentation

The application uses tRPC for type-safe API calls. All API procedures are organized by routers:

### Property Router
- `property.list()` - List all properties with pagination
- `property.getById()` - Get single property with details
- `property.search()` - Search properties by query

### Booking Router (Protected)
- `booking.create()` - Create a new booking
- `booking.list()` - Get user's bookings
- `booking.getById()` - Get booking details
- `booking.cancel()` - Cancel a booking

### Review Router
- `review.create()` - Create a review (protected)
- `review.list()` - Get property reviews

## Features

### Core Features
- **Property Management** - Browse and search accommodations
- **Booking System** - Complete booking workflow
- **User Authentication** - NextAuth.js integration
- **Reviews & Ratings** - Guest reviews and property ratings
- **Payment Integration** - Ready for payment provider integration
- **Dashboard** - Host dashboard for managing properties and bookings
- **Responsive Design** - Mobile-first approach with Tailwind CSS

### Advanced Features
- **Type-Safe API** - Full TypeScript support with tRPC
- **Server State Management** - React Query for API caching
- **Client State Management** - Zustand for UI state
- **Database Transactions** - Prisma for safe database operations
- **Validation** - Zod schema validation
- **Testing** - Unit and component tests with Vitest

## Testing

Run tests with:
```bash
npm test
```

Run tests in watch mode:
```bash
npm test -- --watch
```

Generate coverage report:
```bash
npm test -- --coverage
```

## Performance Optimizations

- Image optimization with Next.js Image component
- Database query optimization with Prisma
- Caching with React Query
- Code splitting and lazy loading
- CSS optimization with Tailwind
- API response caching with tRPC

## Security

- CSRF protection with NextAuth.js
- SQL injection prevention with Prisma
- XSS protection with React
- Environment variable management
- HTTPS support ready
- Secure password handling

## Deployment

### Vercel (Recommended for Next.js)

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Self-Hosted

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker Deployment

```bash
# Build and push to registry
docker build -t your-registry/accommodation-app:latest .
docker push your-registry/accommodation-app:latest

# Deploy using docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

## Environment Variables

See `.env.example` for all available variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Yes | NextAuth session secret |
| `NEXTAUTH_URL` | Yes | Application URL for auth callbacks |
| `GITHUB_ID` | No | GitHub OAuth provider ID |
| `GITHUB_SECRET` | No | GitHub OAuth provider secret |
| `GOOGLE_ID` | No | Google OAuth provider ID |
| `GOOGLE_SECRET` | No | Google OAuth provider secret |

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
# Verify DATABASE_URL in .env.local
npm run db:push --skip-generate
```

### Port Already in Use
```bash
# Change port in next.config.ts or use:
npm run dev -- -p 3001
```

### Build Errors
```bash
# Clear build cache and node_modules
rm -rf .next node_modules
npm install
npm run build
```

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## License

This project is licensed under the ISC License - see LICENSE file for details.

## Support

For support, email support@accommodation.local or open an issue on GitHub.

## Roadmap

- [ ] Payment gateway integration (Stripe, PayPal)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Calendar integration
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Automated invoicing
- [ ] Tax compliance features
- [ ] Loyalty program
