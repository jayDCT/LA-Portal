import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import userRoutes from "./routes/user.js";
import leadRoutes from "./routes/lead.js";
import mediatorRoutes from "./routes/mediator.js";
import authRoutes from "./routes/auth.js";
import locationRoutes from "./routes/location.js";
import accessRoutes from "./routes/access.js";
import typeRoutes from "./routes/typeRoutes.js";
import dashboardRoutes from "./routes/dashboard.js";
import stageRoutes from "./routes/stage.js";
import propertyTypeRoutes from "./routes/propertyTypeRoutes.js";
import sourceCategoryRoutes from "./routes/sourceCategoryRoutes.js";
import sourceRoutes from "./routes/sourceRoutes.js";
import transactionTypeRoutes from "./routes/transactionTypeRoutes.js";
import documentationRoutes from "./routes/documentationRoutes.js";
dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  next();
});

app.use("/api/users", userRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/mediators", mediatorRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/types", typeRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/stage", stageRoutes);
app.use("/api/property-types", propertyTypeRoutes);
app.use("/api/source-categories", sourceCategoryRoutes);
app.use("/api/sources", sourceRoutes);
app.use("/api/transaction-types", transactionTypeRoutes);
app.use("/api/documentation", documentationRoutes);
app.get("/", (req, res) => {
  res.send("Casagrand Backend Running");
});

app.get("/test", (req, res) => {
  res.json({ message: "Test endpoint working!", timestamp: new Date() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global Error Handler:", err);
  res.status(500).json({
    message: "Internal server error",
    error: err.message
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {});
