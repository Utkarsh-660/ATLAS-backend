import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";
import MongoStore from "connect-mongo";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/errorhandler.middleware.js";
import authRouter from "./routes/auth.routes.js";
import subjectRouter from "./routes/subject.routes.js";
import unitRouter from "./routes/unit.routes.js";
import topicRouter from "./routes/topic.routes.js";
dotenv.config({
    path: "./.env"
});

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ limit: "16kb", extended: true }));
app.use(express.static("public"));
app.use(cookieParser());

app.use(cors({
    origin: allowedOrigins.length ? allowedOrigins : "http://localhost:5173",
    methods: ["GET", "PUT", "DELETE", "POST", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

/**app.use(session({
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
}));*/
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/subject", subjectRouter);
app.use("/api/v1/units", unitRouter);
app.use("/api/v1/topic", topicRouter);

app.use(errorHandler);


export { app };
