# Team Messages

A private message board for a youth sports club. Coaches and parents post updates in one place instead of group texts and Facebook, and every message stays saved so anyone can scroll back.

## Features

- Only emails on the club's approved member list can sign up
- Each member is a coach or a parent, shown on every post
- Post, edit, and delete your own messages, and reply to any message
- Coaches can pin messages to the top and rename the club
- Swear words and slurs are blocked, including spaced-out and l33t versions
- Messages are grouped by day, newest first

## Stack

- Next.js 16 (App Router, server actions) with TypeScript
- Tailwind CSS 4
- PostgreSQL with the `pg` package and plain SQL
- bcrypt for passwords, session tokens in httpOnly cookies
- Docker, deployed on Azure Container Apps with Azure Database for PostgreSQL

## Security

- All SQL uses parameters, never pasted-in text
- Edit, delete, pin, and settings are checked on the server, not just hidden in the UI
- Login locks an email for 15 minutes after 5 wrong passwords
- Security headers (no framing, HSTS, nosniff)
- Database password stored as an Azure secret

## Run it locally

1. Create the database and load the tables:
   ```bash
   createdb team_messages
   psql -d team_messages -f db/schema.sql -f db/seed.sql
   ```
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`
3. Install and start:
   ```bash
   npm install
   npm run dev
   ```
4. Sign up with one of the emails in `db/seed.sql`, like `coach@team.test`

## Database changes

`db/schema.sql` is the full schema for a new database. `db/002_club_and_pins.sql` updates an older database that was made before pins and club settings.
