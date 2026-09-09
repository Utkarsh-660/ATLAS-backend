import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

// Store file in memory as Buffer
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf",
        "image/webp",
        "application/octet-stream"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
    } else {
        return cb(
            new ApiError(400, `File type ${file.mimetype} is not supported. Only images and PDFs are allowed.`),
            false
        );
    }
};

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB
    },
    fileFilter
});

export default upload;
export { upload };
