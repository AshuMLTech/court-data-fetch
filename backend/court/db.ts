import { SQLDatabase } from "encore.dev/storage/sqldb";

export const courtDB = new SQLDatabase("court", {
  migrations: "./migrations",
});
