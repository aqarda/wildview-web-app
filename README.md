# WildView

WildView is a web app for exploring the zoo. Anyone can browse the animals, search and filter them, look at the zoo zones on a map and check feeding times. Registered users can also save favourite animals and tick off the ones they have seen on their My Zoo page. Admins keep everything up to date: animals, photos, zones and schedules.

CPRG 306 Web Development 2 term project, Team TreeBytes.

Live site: https://wildview-web-app.vercel.app/

GitHub: https://github.com/aqarda/wildview-web-app

## Who can do what

| What you can do                                    | Guest | Registered user | Admin |
| -------------------------------------------------- | ----- | --------------- | ----- |
| Browse, search and filter animals                  | Yes   | Yes             | Yes   |
| See animal pages, zones, the map and feeding times | Yes   | Yes             | Yes   |
| Save favourites and use the My Zoo page            | No    | Yes             | Yes   |
| See staff shifts                                   | No    | No              | Yes   |
| Add, edit and delete animals, photos and zones     | No    | No              | Yes   |
| Change feeding times and staff shifts              | No    | No              | Yes   |

Everyone who signs up starts as a registered user. Only the team can make an account an admin, from the Supabase SQL Editor.

The same rules are set in the database with Supabase Row Level Security, so they still hold if someone skips the website and calls Supabase directly.

## Tech stack

- Next.js 16 (App Router) with React and TypeScript
- Tailwind CSS
- Supabase: PostgreSQL database, Auth (sign-up and log-in), Storage (animal photos) and Row Level Security
- Vercel for hosting

## Run it locally

You need Node.js 20.9 or newer (we use 22 or 24) and access to our Supabase project.

1. Clone the repo and install the packages:

   ```bash
   git clone https://github.com/aqarda/wildview-web-app.git
   cd wildview-web-app
   npm install
   ```

2. Make a file called `.env.local` in the project folder with these two lines:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

   Both values are in the Supabase dashboard. Click **Connect** at the top of the project page, or go to **Project Settings > API Keys**. Never commit `.env.local`.

3. Start the app:

   ```bash
   npm run dev
   ```

   Then open http://localhost:3000.

## Setting up the database

You only need this for a new Supabase project. Our shared project is already set up.

Open the **SQL Editor** in Supabase and run the files in the `supabase` folder in this order:

1. The animals and zones tables and their sample data
2. `profiles-and-roles.sql`: a profile with a role for every account
3. `zone-map-and-search.sql`: map positions for zones and indexes for the animal search
4. `security-rules.sql`: who can read and change profiles, animals, zones and the photo bucket
5. The feeding times, staff shifts, favourites and seen list tables
6. `security-rules-visitor-features.sql`: who can read and change those four tables
7. `demo-accounts.sql`, after making the two demo accounts (see below)

Each file can be run again without breaking anything.

## Demo accounts

| Access level    | Email               | Password                            |
| --------------- | ------------------- | ----------------------------------- |
| Admin           | admin@wildview.test | Given in our Brightspace submission |
| Registered user | user@wildview.test  | Given in our Brightspace submission |

Guests do not need an account. Just open the site without logging in.

The passwords are kept out of this repo because anyone who can see it could log in as our admin.

To make the demo accounts in a new project:

1. In Supabase go to **Authentication > Users > Add user > Create new user**.
2. Add `admin@wildview.test` with a password and tick **Auto Confirm User**. Do the same for `user@wildview.test`.
3. Run `supabase/demo-accounts.sql` in the SQL Editor. It makes the first account an admin and lists every account with its role.

## Checking the security rules

`scripts/check-security-rules.mjs` logs in as a guest, a registered user and an admin and tries things each one should and should not be able to do. Add the demo accounts to `.env.local`:

```text
DEMO_USER_EMAIL=user@wildview.test
DEMO_USER_PASSWORD=the-user-password
DEMO_ADMIN_EMAIL=admin@wildview.test
DEMO_ADMIN_PASSWORD=the-admin-password
```

Then run:

```bash
node --env-file=.env.local scripts/check-security-rules.mjs
```

Every line should say PASS. Lines for tables that are not made yet say SKIP. The script removes anything it adds.

## Pages

| Page            | Who can open it | What it shows                                      |
| --------------- | --------------- | -------------------------------------------------- |
| `/animals`      | Everyone        | Animal gallery with search, filters and pages      |
| `/animals/[id]` | Everyone        | One animal: photo, facts, zone and feeding times   |
| `/zones`        | Everyone        | Zoo map and the list of zones                      |
| `/zones/[id]`   | Everyone        | One zone and the animals that live there           |
| `/admin/zones`  | Admins          | Add, edit and delete zones and set their map spots |

## API routes

| Method | Route               | Who can use it | What it does                                                                                                                     |
| ------ | ------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/animals`      | Everyone       | List animals. Accepts `search` (name, species, habitat or diet), `category`, `status`, `zone`, `onView=true`, `page` and `limit` |
| GET    | `/api/animals/[id]` | Everyone       | One animal with its zone                                                                                                         |
| POST   | `/api/animals`      | Admins         | Add an animal                                                                                                                    |
| PUT    | `/api/animals/[id]` | Admins         | Replace all of an animal's details                                                                                               |
| PATCH  | `/api/animals/[id]` | Admins         | Change some of an animal's details                                                                                               |
| DELETE | `/api/animals/[id]` | Admins         | Delete an animal                                                                                                                 |
| GET    | `/api/zones`        | Everyone       | List zones with the number of animals in each                                                                                    |
| POST   | `/api/zones`        | Admins         | Add a zone                                                                                                                       |
| GET    | `/api/zones/[id]`   | Everyone       | One zone                                                                                                                         |
| PUT    | `/api/zones/[id]`   | Admins         | Replace a zone's details                                                                                                         |
| DELETE | `/api/zones/[id]`   | Admins         | Delete a zone (only if no animals are in it)                                                                                     |

Errors come back as JSON with an `error` message and a status code: 400 for bad input, 401 when you need to log in, 403 when you are not an admin, 404 when something does not exist and 409 for a clash, such as a zone name that is already taken.

## Deployment

The app is hosted on Vercel and connected to this repo, so every merge into `main` goes live on its own. Each pull request also gets its own preview link.

To set it up again in a new Vercel account:

1. In Vercel choose **Add New > Project** and import `wildview-web-app` from GitHub.
2. Before deploying, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` under **Environment Variables**, with the same values as `.env.local`.
3. Click **Deploy** and copy the live link into the top of this README.
4. In Supabase go to **Authentication > URL Configuration**. Set **Site URL** to the live link and add `http://localhost:3000/**` under **Redirect URLs**, so sign-up emails send people back to the right site.

## Folder layout

```text
src/app/              Pages and API routes
src/components/       React components, grouped by feature
src/lib/              Database queries, access level checks and shared lists
supabase/             SQL scripts to run in the Supabase SQL Editor
scripts/              Test scripts (security rules, load and concurrent-write tests)
```

## Team

Patrick Bouley, John Leandro Loyao, Fernando Lopez Areal-Serrano

## Photo credits
