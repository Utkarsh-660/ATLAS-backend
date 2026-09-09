import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";
import MongoStore from "connect-mongo";
import { errorHandler } from "./middleware/errorhandler.middleware.js";

dotenv.config({
    path: "./.env"
});

const app = express();

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ limit: "16kb", extended: true }));
app.use(express.static("public"));

app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    methods: ["GET", "PUT", "DELETE", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ 
        mongoUrl: `${process.env.MONGO_URL}/${process.env.DB_NAME}` 
    }),
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Routes declaration
// e.g. import healthcheckRouter from "./routes/healthcheck.routes.js";
// app.use("/api/v1/healthcheck", healthcheckRouter);

// Global error handling middleware
app.use(errorHandler);

export { app };
