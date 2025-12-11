import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

// Create the connection pool
const connection = mysql.createPool({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "root123",
  database: "chatapp",
});

// Create the database instance
export const db = drizzle(connection, { schema, mode: "default" });

export { schema };
