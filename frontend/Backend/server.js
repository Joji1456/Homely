import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { router } from "./backend/src/routes/userRoutes.js";
import { propertyRouter } from "./backend/src/routes/propertyRouter.js";
import { bookingRouter } from "./backend/src/routes/bookingRouter.js";

dotenv.config();

const app = express();

// Middleware
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3005'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Check for required environment variables
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI not found in .env file");
  process.exit(1);
}

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err.message));

// Routes
app.get("/", (req, res) => {
  res.send("Homely backend running successfully!");
});

// Test route
app.post('/api/v1/rent/user/test', (req, res) => {
  res.json({ message: 'Test route working', body: req.body });
});

// Add preflight handling
app.options('*', cors());

app.use('/api/v1/rent/user', router);
app.use('/api/v1/rent/listing', propertyRouter);
app.use('/api/v1/rent/user/booking', bookingRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue)[0];
    const duplicateValue = err.keyValue[duplicateField];
    
    let message = 'Duplicate entry found';
    if (duplicateField === 'email') {
      message = `Email '${duplicateValue}' is already registered`;
    } else if (duplicateField === 'phoneNumber') {
      message = `Phone number '${duplicateValue}' is already registered`;
    }
    
    return res.status(400).json({ 
      status: 'fail',
      message 
    });
  }
  
  res.status(500).json({ 
    status: 'error',
    message: err.message 
  });
});

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`✅ Server running in ${process.env.NODE_ENV || 'development'} mode on port ${port}`);
    console.log(`Frontend access URL: ${process.env.ORIGIN_ACCESS_URL || 'http://localhost:5173'}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`❌ Port ${port} is busy, trying port ${parseInt(port) + 1}`);
      startServer(parseInt(port) + 1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
};

const PORT = parseInt(process.env.PORT) || 3005;
startServer(PORT);



