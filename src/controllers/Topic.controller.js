import { Topic } from "../models/Topic.models.js";
import { Subject } from "../models/Subject.models.js";
import { Unit } from "../models/Unit.models.js";
import { asyncHandler, ApiError, ApiResponse } from "../utils/index.js";

const createTopic = asyncHandler(async (req, res) => {
    const { unitId, subjectId } = req.params;
    const { title, yturl, ytUrl, YouTubeUrl } = req.body;

    if (!title) {
        throw new ApiError(400, "Topic title is required");
    }

    const [subject, unit] = await Promise.all([
        Subject.findById(subjectId),
        Unit.findById(unitId)
    ]);

    if (!subject) {
        throw new ApiError(404, "Subject does not exist");
    }
    if (!unit) {
        throw new ApiError(404, "Unit does not exist");
    }

    const topic = await Topic.findOne({ subject: subjectId, unit: unitId, title });
    if (topic) {
        throw new ApiError(409, "Topic already exists for this unit");
    }

    const topiccreate = await Topic.create({
        subject: subjectId,
        unit: unitId,
        title: title,
        YouTubeUrl: ytUrl || yturl || YouTubeUrl || ""
    });

    return res.status(201).json(new ApiResponse(201, topiccreate, "Topic created successfully"));
});

// PATCH --> /api/v1/topic/:topicId
const updateTopic = asyncHandler(async (req, res) => {
    const { topicId } = req.params;
    const { title, ytUrl, yturl, YouTubeUrl } = req.body;

    const topic = await Topic.findById(topicId);
    if (!topic) {
        throw new ApiError(404, "Topic does not exist");
    }

    if (title) topic.title = title;

    const newYtUrl = ytUrl ?? yturl ?? YouTubeUrl;
    if (newYtUrl !== undefined) {
        topic.YouTubeUrl = newYtUrl;
    }

    await topic.save({ validateBeforeSave: false });

    return res
        .status(200)
        .json(new ApiResponse(200, topic, "Topic updated successfully"));
});

// GET --> /api/v1/topic/:subjectId/:unitId?page=1&limit=10
const gettopics = asyncHandler(async (req, res) => {
    const { subjectId, unitId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const [subject, unit] = await Promise.all([
        Subject.findById(subjectId),
        Unit.findById(unitId)
    ]);

    if (!subject) {
        throw new ApiError(404, "Subject does not exist");
    }

    if (!unit) {
        throw new ApiError(404, "Unit does not exist");
    }

    const options = {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 10,
    };

    const topics = await Topic.paginate(
        { subject: subjectId, unit: unitId },
        options
    );

    return res
        .status(200)
        .json(new ApiResponse(200, topics, "Topics fetched successfully"));
});

export { createTopic, updateTopic, gettopics };
