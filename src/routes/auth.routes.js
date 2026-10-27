import { Router } from "express";
import { googleCallback, googleLogin } from "../controllers/auth.controller.js";
const router=Router();
router.get("/google",googleLogin);
router.get("/google/callback",googleCallback)
router.patch("/complete-profile", verifyJWT, completeProfile);
export default router;