import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import mongoose from "mongoose";
import { activitiesRouter } from "./routes/activities";
import { studentsRouter } from "./routes/students";
import { teachersRouter } from "./routes/teachers";
import { activityTemplatesRouter } from "./routes/activityTemplates";
import { adminRouter } from "./routes/admin";
import { TeacherModel } from "./models/Teacher";

// Sample teacher data for testing
const createSampleTeacher = async () => {
  try {
    // Check if sample teacher already exists
    const existingTeacher = await TeacherModel.findOne({ facultyId: 'FAC-CSE-001' });
    if (!existingTeacher) {
      const sampleTeacher = {
        facultyId: 'FAC-CSE-001',
        name: 'Dr. Rajesh Kumar',
        email: 'rajesh.kumar@sanjivani.edu.in',
        phone: '9876543210',
        department: 'Computer Science & Engineering',
        designation: 'Associate Professor',
        profilePhoto: '',
        status: 'active'
      };
      
      await TeacherModel.create(sampleTeacher);
      console.log('✅ Sample teacher created successfully');
    }
  } catch (error) {
    console.error('❌ Error creating sample teacher:', error);
  }
};

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // MongoDB connection
  const mongoUri = process.env.MONGODB_URI || "mongodb+srv://shubhamnagare83:fx5ssGjb58bBOPrM@cluster0.y5efl5m.mongodb.net/MAPSanjivani";
  if (!mongoose.connection.readyState) {
    mongoose
      .connect(mongoUri, { dbName: process.env.MONGODB_DBNAME })
      .then(() => {
        const { name, host } = mongoose.connection;
        console.log(`✅ MongoDB connected → db: ${name} @ ${host}`);
        // Create sample data after successful connection
        createSampleTeacher();
      })
      .catch((err) => console.error("❌ MongoDB connection error:", err));
  }

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.use("/api/activities", activitiesRouter);
  app.use("/api/students", studentsRouter);
  app.use("/api/teachers", teachersRouter);
  app.use("/api/activity-templates", activityTemplatesRouter);
  app.use("/api/admin", adminRouter);

  // Health with DB state
  app.get("/health", (_req, res) => {
    const dbState = mongoose.connection.readyState; // 0=disconnected, 1=connected
    res.json({ ok: true, dbConnected: dbState === 1 });
  });

  return app;
}
