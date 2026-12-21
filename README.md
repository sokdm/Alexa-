# Típicos Alexa Store

## MongoDB Atlas setup

1. Copy `.env.example` to `.env`.
2. In MongoDB Atlas, create a database user and allow the app's network address in Network Access.
3. Set `MONGODB_URI` to the Atlas connection string, including a database name, for example:

   `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tipicos_alexa?retryWrites=true&w=majority`

   URL-encode special characters in the username or password. Keep `.env` private.
4. Set the SMTP variables listed in `.env.example` on Render, along with `JWT_SECRET`. The
   client chooses her email and password on the admin login page. The app emails a
   one-time verification code; after entering it, the email and password are saved in
   MongoDB. Future sign-ins use that email and password without another code. For Gmail,
   use a Google App Password for `SMTP_PASS`; do not use the normal account password.
5. Install packages with `npm install`, then run `npm run dev`.

Seed sample products with `npx tsx --env-file=.env src/db/seed.ts`. Add `--force` to replace existing products.
