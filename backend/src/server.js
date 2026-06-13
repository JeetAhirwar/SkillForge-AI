import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./config/db.js";

dotenv.config();

const port = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(port, () => console.log(`SkillForge AI API running on port ${port}`)))
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
