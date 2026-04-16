const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db.js');
const userRoutes = require('./routes/user.js');
const leadRoutes = require('./routes/lead.js');
const mediatorRoutes = require('./routes/mediator.js');
const authRoutes = require('./routes/auth.js');
const locationRoutes = require('./routes/location.js');
const accessRoutes = require('./routes/access.js');
const typeRoutes = require('./routes/typeRoutes.js');
const dashboardRoutes = require('./routes/dashboard.js');
const stageRoutes = require('./routes/stage.js');
const propertyTypeRoutes = require('./routes/propertyTypeRoutes.js');
const sourceCategoryRoutes = require('./routes/sourceCategoryRoutes.js');
const sourceRoutes = require('./routes/sourceRoutes.js');
const transactionTypeRoutes = require('./routes/transactionTypeRoutes.js');
const documentationRoutes = require('./routes/documentationRoutes.js');
const notesCategoryRoutes = require('./routes/notesCategoryRoutes.js');
const liaisonStageRoutes = require('./routes/liaisonStageRoutes.js');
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
app.use("/api/notes-category", notesCategoryRoutes);
app.use("/api/liaison-stages", liaisonStageRoutes);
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
app.listen(PORT, () => {
});
