import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ACCESS_TOKEN_SECRET } from "../constants.js";

const VerifyJWT = async (req, res, next) => {
    try {
        // Extract token from cookies or Authorization header
        const token =
            req.cookies?.accessToken ||
            req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            throw new ApiError(401, "Unauthorized: No token provided");
        }

        // Decode and verify the token
        const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);

        // Find user by id from decoded token, exclude sensitive fields
        const user = await User.findById(decoded._id).select(
            "-password -refreshToken -emailVerificationtoken -emailVerificationexpiry"
        );

        if (!user) {
            throw new ApiError(401, "Unauthorized: Invalid access token");
        }

        // Attach user to request object
        req.user = user;
        next();
    } catch (err) {
        throw new ApiError(err.statusCode || 401, err.message || "Unauthorized");
    }
};

export { VerifyJWT };

