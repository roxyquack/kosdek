# Kosdek

Kosdek is a mobile-first student boarding house finder for Universitas Universal (UVERS) in Batam. It uses Next.js App Router, React, Tailwind CSS, Lucide, Prisma, and SQLite.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The first startup creates the SQLite database in `prisma/kosdek.db` and seeds eight sample listings, resident quotes, three demo accounts, and feedback. Startup preserves edits after the initial seed. Use the **Student**, **Admin**, and **System team** buttons on the **Log in** page to try each role.

The demo properties, resident quotes, photos, rents, and owner phone numbers are illustrative. The generated WhatsApp links show the intended handoff and use placeholder numbers for seeded listings. Add real properties and owner numbers from the Admin Dashboard.

## Run in GitHub Codespaces

Open the repository in a Codespace and change into the folder containing `package.json` (`kosdek-source` if the app was uploaded under that folder). Run `npm ci` and `npm run dev`. When Next.js reports it is ready, open port **3000** from the **Ports** tab. The app automatically accepts Server Actions from that Codespace’s forwarded port 3000 hostname.

## Configure a campus

Edit `lib/campus.mjs` before initializing a fresh database, or change the persisted settings in **System Management → Settings**. UVERS uses the [Indonesian education ministry’s campus coordinates](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/101025). Listings with coordinates use straight-line Haversine distance to the active campus, and listings entered with a distance use that value. OpenStreetMap uses the listing pin when coordinates are available and the campus reference pin otherwise. Map tiles require internet access.

## Run a production build

```sh
npm run build
npm start
```

For a live site, set `DEMO_MODE=false`, point `DATABASE_URL` at a fresh SQLite file on a persistent volume, and set `SYSTEM_TEAM_EMAIL` and `SYSTEM_TEAM_PASSWORD` on initial startup to create the first System Team account. Use a password of at least 12 characters. See `.env.example` for optional variables. Uploaded photos are stored in the SQLite database, so back up the database file.

The System Team can create student and admin accounts, change roles, and disable access from **Accounts**. Listing confirmations and reports go through the admin queue. A verification timestamp changes when an admin explicitly marks the listing verified.
