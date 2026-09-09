import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import { Readable } from "stream";

dotenv.config({
    path: "./.env"
});

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Uploads a file buffer directly to Cloudinary using streams
 * @param {Buffer} buffer - File buffer from req.file.buffer
 * @param {string} folder - Target folder name on Cloudinary (default: "atlas")
 * @returns {Promise<object>} Cloudinary upload response object
 */
const uploadOnCloudinary = (buffer, folder = "atlas") => {
    return new Promise((resolve, reject) => {
        if (!buffer) {
            return resolve(null);
        }

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "auto"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }
                return resolve(result);
            }
        );

        Readable.from(buffer).pipe(uploadStream);
    });
};

/**
 * Deletes an asset from Cloudinary by public ID
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<object>} Cloudinary destroy response
 */
const deleteFromCloudinary = async (publicId) => {
    try {
        if (!publicId) return null;
        const result = await cloudinary.uploader.destroy(publicId);
        return result;
    } catch (error) {
        console.error("Error deleting file from Cloudinary:", error);
        return null;
    }
};

export { uploadOnCloudinary, deleteFromCloudinary };
