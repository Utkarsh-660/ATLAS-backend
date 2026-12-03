import { Router } from "express";
import { createUnit, deleteUnit, updateUnit, getunits } from "../controllers/Unit.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.post("/:subjectId", upload.array("pdfs"), createUnit);
router.get("/:subjectId", getunits);
router.patch("/:unitId", upload.array("pdfs"), updateUnit);
router.delete("/:unitId", deleteUnit);

export default router;
