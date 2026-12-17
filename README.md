# doorstep
All-in-one student accomodation finder

Hey team 👋 Here's how to run Doorstep locally. Follow these instructions carefully:

*Before you start, install:*
- Node.js (LTS), Git and PostgreSQL
- Make free accounts on clerk.com and ngrok.com

*1. Clone and install*
```
git clone <repo-url>
cd doorstep
cd backend && npm install
cd ../frontend && npm install
```

*2. Create YOUR OWN Clerk app*
Don't ask anyone for their keys. On clerk.com click Create application (name it "Doorstep") and enable Email sign-in. Then open API Keys and keep the Publishable key and Secret key handy.

*3. Backend env*
In backend/, copy .env.example to .env and fill in:
- PORT=3000
- FRONTEND_URL=http://localhost:5173
- DATABASE_URL = your local Postgres URL
- CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY = from your Clerk app
- CLERK_WEBHOOK_SIGNING_SECRET = from step 6 (leave empty for now)

*4. Frontend env*
In frontend/, copy .env.example to .env and fill in:
- VITE_CLERK_PUBLISHABLE_KEY = your publishable key
- VITE_BACKEND_URL=http://localhost:3000

*5. Database*
Create an empty Postgres database called doorstep, then run this from backend/ to create the tables:
```
npm run db:migrate
```

*6. Webhooks (this syncs Clerk users into our database)*
a) Add your ngrok token: ngrok config add-authtoken <your-token> (get it from the ngrok dashboard)
b) In the ngrok dashboard open Domains and claim your free static domain
c) Run: ngrok http 3000
d) In your Clerk dashboard go to Webhooks, then Add endpoint. URL: https://YOUR-DOMAIN.ngrok-free.dev/api/webhooks/clerk. Subscribe to ONLY user.created, user.updated and user.deleted
e) Open the endpoint, reveal the Signing Secret (starts with whsec_) and paste it into backend/.env as CLERK_WEBHOOK_SIGNING_SECRET

Restart the backend after any .env change.

*7. Run it (3 terminals)*
```
cd backend && npm run dev
cd frontend && npm run dev
ngrok http 3000
```
Then open http://localhost:5173

*8. Check that it works*
Sign up, pick a role, and land on your dashboard. Then run npm run db:studio in backend/ and confirm your user shows up in the users table.

*Rules*
- Never commit .env files or share secret keys. Everyone uses their own Clerk app.
- After pulling new code, run npm run db:migrate in backend/.
- If you change src/db/schema.ts, run npm run db:generate, then db:migrate, and commit the new files in the drizzle/ folder.
- In the backend, imports that start with ./ or ../ must end in .js (example: '../db/index.js').
- To test the admin dashboard, open YOUR Clerk dashboard, find your user, and set Public metadata to {"role": "admin"}.
