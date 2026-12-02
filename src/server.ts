import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";


const startServer = async () => {
  try {
    const result = await pool.query(`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  ORDER BY table_name;
`);

console.log("Database Tables:", result.rows);

    app.listen(env.PORT, () => {
      console.log(`EventHive server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect database:", error);
    process.exit(1);
  }
};

startServer();