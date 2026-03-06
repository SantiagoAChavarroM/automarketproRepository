// server.js

import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { testConnection } from "./config/mysql.js";
import autoRoutes from "./index/auto.routes.js";
import uploadRoutes from "./index/upload.routes.js";
import { connectMongo } from "./config/mongo.js";
import reportsRoutes from "./index/reports.routes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use(express.static("public"));
app.use("/api/autos", autoRoutes);
app.use("/api/autos", uploadRoutes);
app.use("/api/reports", reportsRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await testConnection();
  await connectMongo();
});