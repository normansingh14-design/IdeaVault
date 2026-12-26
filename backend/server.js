import express from "express";
import studentsRoutes from "./src/routes/studentRoutes.js"
import ideaRoutes from "./src/routes/ideaRoutes.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { ensureDatabase, testConnection } from "./src/config/db.js";
import { initDb } from "./src/config/initDb.js";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/authRoutes.js"
import { authorize, protect } from "./src/middleware/authMiddleware.js";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import { AVATARS_DIR } from "./src/config/paths.js";

const app = express();
const PORT = 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "class",
    version: "v1.2.1",
  });
});

app.use("/api/students",protect, studentsRoutes);
app.use("/api/ideas", protect, ideaRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", protect, authorize("admin"), userRoutes);
app.use("/api/profile", protect, profileRoutes);
app.use("/uploads/avatars", express.static(AVATARS_DIR));

app.use(notFound);
app.use(errorHandler);

// app.listen(PORT, () => {
//   console.log(`Server is runnin on ${PORT}`);
// });
async function start() {
  try{
    await initDb();
    app.listen(PORT, ()=>{
      console.log(`Server started at ${PORT}`)
    });
  }catch(error){
    console.error("Could not start the server: ", error.message);
    process.exit();
  }
}
start()
