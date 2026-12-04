# croche.lights

A Next.js storefront and admin backend using MongoDB Atlas for data and Cloudinary for image storage.

## Local setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env` and fill in:
   - `MONGODB_URI` and `MONGODB_DB`
   - `AUTH_SECRET` (at least 32 random characters)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the initial seed

3. Seed the admin user, indexes, default content, and contact settings. If the admin already exists, its password is preserved:

   ```bash
   npm run seed
   ```

   To intentionally reset the admin password to the current `ADMIN_PASSWORD` value:

   ```bash
   npm run seed -- --reset-admin-password
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

The admin dashboard is available at `/admin/login`.

## Verification

```bash
npm run typecheck
npm run build
```

## Vercel deployment

Add the same MongoDB, JWT, and Cloudinary environment variables in the Vercel project settings. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are only needed when running the seed script and do not need to be runtime environment variables unless you want to reseed from a deployment environment.
