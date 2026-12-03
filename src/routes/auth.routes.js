import { Router } from "express";
import { 
    googleCallback, 
    googleLogin, 
    Login, 
    getCurrentUser,
    register, 
    VerifyEmail, 
    resetPassword, 
    forgotPasswordRequest, 
    changePassword,
    CompleteProfile,
    Logout
} from "../controllers/auth.controller.js";
import { LoginValidator, UserRegisterValidator } from "../validators/index.js";
import { validate } from "../middleware/validator.middleware.js";
import { upload } from "../middleware/multer.middleware.js";
import { VerifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/google", googleLogin);
router.get("/google/callback", googleCallback);
router.patch("/complete-profile", VerifyJWT, CompleteProfile);
router.get("/me", VerifyJWT, getCurrentUser);
router.post("/register", upload.single("avatar"), UserRegisterValidator(), validate, register);
router.post("/login", LoginValidator(), validate, Login);
router.post("/Login", LoginValidator(), validate, Login);
router.post("/logout", VerifyJWT, Logout);
router.get("/verify-email/:VerificationToken", VerifyEmail);
router.post("/changepassword", VerifyJWT, changePassword);
router.post("/change-password", VerifyJWT, changePassword);
router.post("/forgot-password", forgotPasswordRequest);
router.post("/reset-password/:token", resetPassword);

export default router;
