import { Router } from "express";
import { createSubject, Addofferings, getSubjects } from "../controllers/Subject.controller.js";
import { VerifyJWT } from "../middleware/auth.middleware.js";
import { createSubjectValidator, addOfferingsValidator } from "../validators/index.js";
import { validate } from "../middleware/validator.middleware.js";

const router = Router();

router.post("/create", createSubjectValidator(), validate, createSubject);
router.patch("/:subjectId/add-offering", addOfferingsValidator(), validate, Addofferings);
router.get("/", VerifyJWT, getSubjects);

export default router;
