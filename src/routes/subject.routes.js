import { Router } from "express";
import { createSubject, Addofferings, getSubjects } from "../controllers/Subject.controller.js";
import { VerifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/create", createSubject);
router.patch("/:subjectId/add-offering", Addofferings);
router.get("/", VerifyJWT, getSubjects);

export default router;
