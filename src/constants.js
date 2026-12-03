import dotenv from "dotenv";

dotenv.config({
    path: "./.env"
});

// Server
export const PORT = process.env.PORT || 8000;
export const NODE_ENV = process.env.NODE_ENV || "development";

// Database
export const MONGO_URL = process.env.MONGO_URL;

export const DB_NAME = process.env.DB_NAME;

// CORS
export const CORS_ORIGIN = process.env.CORS_ORIGIN?.split(",") || ["http://localhost:5173"];

// Session
export const SESSION_SECRET = process.env.SESSION_SECRET;

// JWT
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
export const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || "1d";
export const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
export const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || "7d";

// Cloudinary
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

export const CLIENT_SECRET=process.env.CLIENT_SECRET
export const CLIENT_ID=process.env.CLIENT_ID
export const GOOGLE_REDIRECT_URI=process.env.GOOGLE_REDIRECT_URI

// Mailer
export const MAILER_EMAIL    = process.env.MAILER_EMAIL;
export const MAILER_PASSWORD = process.env.MAILER_PASSWORD;
export const CLIENT_URL=process.env.CLIENT_URL
export const BASE_URL=process.env.BASE_URL

export const GMAIL_APP_PASSWORD=process.env.GMAIL_APP_PASSWORD
export const GMAIL_USER=process.env.GMAIL_USER