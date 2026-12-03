import { asyncHandler, ApiError, ApiResponse } from "../utils/index.js";
import { Subject } from "../models/Subject.models.js";

const createSubject = asyncHandler(async (req, res) => {
    const { name, branch, semester } = req.body;

    if (!name || !branch || !semester) {
        throw new ApiError(400, "Name, branch, and semester are required");
    }

    // Generate slug from name + branch + semester  e.g. "data-structures-ai-ml-3"
    const slug = `${name}-${branch}-${semester}`
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")        // spaces → hyphens
        .replace(/[^a-z0-9-]/g, "")  // remove special chars
        .replace(/-+/g, "-");        // collapse multiple hyphens

    // Check for duplicate subject using the slug
    const existingSubject = await Subject.findOne({ slug });
    if (existingSubject) {
        throw new ApiError(
            409,
            `Subject already exists for branch "${branch}", semester "${semester}" with name "${name}"`
        );
    }

    const subject = await Subject.create({
        name,
        slug,
        offering: [{ branch, semester: String(semester) }],
    });

    return res
        .status(201)
        .json(new ApiResponse(201, subject, "Subject created successfully"));
});

const Addofferings = asyncHandler(async (req, res) => {
    const { subjectId } = req.params;
    const offerings = req.body;

    if (!Array.isArray(offerings) || offerings.length === 0) {
        throw new ApiError(400, "Offerings array is required");
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
        throw new ApiError(404, "Subject does not exist");
    }

    const exist = (o) =>
        subject.offering.some(
            (x) => x.branch === o.branch && String(x.semester) === String(o.semester)
        );

    const toAdd = offerings.filter((o) => !exist(o));
    subject.offering.push(...toAdd);
    await subject.save({ validateBeforeSave: false });

    return res
        .status(200)
        .json(new ApiResponse(200, subject, "Offerings added successfully"));
});

const getSubjects = asyncHandler(async (req, res) => {
    const semester = Number(req.query.Semester || req.query.semester);
    if (!semester || semester < 1 || semester > 8) {
        throw new ApiError(400, "Invalid semester");
    }

    const subjects = await Subject.find({
        offering: {
            $elemMatch: {
                branch: req.user.branch,
                semester: String(semester),
            },
        },
    }).select("name slug offering");

    return res
        .status(200)
        .json(new ApiResponse(200, subjects, "Successfully fetched the subjects"));
});

export { createSubject, Addofferings, getSubjects };
