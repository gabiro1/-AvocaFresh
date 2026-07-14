# AvocaFresh Performance Documentation

## Frontend Performance Budgets

- Initial page weight: < 1.5 MB
- Primary marketing routes: < 1 MB where achievable
- Page load: < 3 seconds on mobile
- TTFB: < 1.3 seconds

## Core Web Vitals Targets

- LCP: <= 2.5s
- INP: <= 200ms
- CLS: <= 0.1

## Running Performance Tests

### Frontend Build Analysis

```bash
cd frontend
npm run build
npm run analyze
```

### Production Build

```bash
cd frontend
npm run build
npm run preview
```

### Backend Load Testing

```bash
k6 run --vus 10 --duration 30s http://localhost:3000/api/health
```

### Lighthouse

```bash
npx lighthouse http://localhost:5173 --output html --output-path ./lighthouse-report.html
```

## Architecture

```
Frontend (React + Vite)
    |
    | REST API
    |
Backend (Express)
    |
    ├── PostgreSQL (Prisma)
    |
    └── Redis
            |
            └── BullMQ Workers
```

## Key Performance Decisions

- Route-level code splitting via React.lazy
- LazyMotion for reduced Framer Motion bundle
- Manual chunk splitting (vendor, motion, charts, forms)
- Cursor-based pagination
- Redis caching for expensive aggregates
- Background jobs for email/notification
- Compression via production CDN/proxy
