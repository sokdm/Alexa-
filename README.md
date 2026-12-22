# Típicos Alexa Store

## MongoDB Atlas setup

1. Copy `.env.example` to `.env`.
2. In MongoDB Atlas, create a database user and allow the app's network address in Network Access.
3. Set `MONGODB_URI` to the Atlas connection string, including a database name, for example:

   `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tipicos_alexa?retryWrites=true&w=majority`

   URL-encode special characters in the username or password. Keep `.env` private.
4. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET` in Render. The admin login
   accepts those credentials and stores the password as a bcrypt hash in MongoDB.
5. Install packages with `npm install`, then run `npm run dev`.

Seed sample products with `npx tsx --env-file=.env src/db/seed.ts`. Add `--force` to replace existing products.
