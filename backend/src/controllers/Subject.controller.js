import { asyncHandler, ApiError, ApiResponse } from "../utils/index.js";
import { Subject } from "../models/Subject.models.js";

const createSubject = asyncHandler(async (req, res) => {
    const { name, branch, semester, batch, pce = false, oae = false } = req.body;

    if (!name || !branch || !semester || !batch) {
        throw new ApiError(400, "Name, branch, semester, and batch are required");
    }

    // Generate slug from name + branch + semester + batch e.g. "data-structures-ai-ml-3-2024"
    const slug = `${name}-${branch}-${semester}-${batch}`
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
            `Subject already exists for branch "${branch}", semester "${semester}", batch "${batch}" with name "${name}"`
        );
    }

    const subject = await Subject.create({
        name,
        slug,
        offering: [{
            branch,
            semester: String(semester),
            batch: String(batch),
            pce,
            oae,
        }],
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

    const findExisting = (o) =>
        subject.offering.find(
            (x) =>
                x.branch === o.branch &&
                String(x.semester) === String(o.semester) &&
                String(x.batch) === String(o.batch)
        );

    for (const offering of offerings) {
        const existing = findExisting(offering);
        if (existing) {
            if (offering.pce !== undefined) existing.pce = offering.pce;
            if (offering.oae !== undefined) existing.oae = offering.oae;
            continue;
        }

        subject.offering.push({
            branch: offering.branch,
            semester: String(offering.semester),
            batch: String(offering.batch),
            pce: offering.pce ?? false,
            oae: offering.oae ?? false,
        });
    }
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

    const batch = req.query.batch || req.query.Batch || req.user?.batch;

    const subjects = await Subject.find({
        offering: {
            $elemMatch: {
                branch: req.user.branch,
                semester: String(semester),
                ...(batch ? { batch: String(batch) } : {}),
            },
        },
    }).select("name slug offering");

    return res
        .status(200)
        .json(new ApiResponse(200, subjects, "Successfully fetched the subjects"));
});

export { createSubject, Addofferings, getSubjects };
