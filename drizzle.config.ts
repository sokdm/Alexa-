// Drizzle Kit settings. Reads DATABASE_URL from .env locally, or from the environment
// on Vercel and in CI, so `npx drizzle-kit push` targets whichever database you point it at.
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ quiet: true });

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Add it to .env or export it before running drizzle-kit.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url },
});
