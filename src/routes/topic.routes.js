import { Router } from "express";
import { createTopic, updateTopic, gettopics } from "../controllers/Topic.controller.js";

const router = Router();

router.post("/:subjectId/:unitId", createTopic);
router.get("/:subjectId/:unitId", gettopics);
router.patch("/:topicId", updateTopic);

export default router;
