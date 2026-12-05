
import { body } from "express-validator";

const VALID_BRANCHES = ["AI-ML", "IIOT", "AI-DS", "AR"];
const BATCH_REGEX = /^\d{4}(-\d{4})?$/;
const BATCH_MSG = "Batch must be a year or year range (e.g. 2026 or 2026-2030)";

const UserRegisterValidator = () => {
    return [
        body("name")
            .notEmpty().withMessage("Name is required")
            .trim(),

        body("email")
            .isEmail().withMessage("Invalid email address")
            .trim(),

        body("password")
            .notEmpty().withMessage("Password is required")
            .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),

        body("enrollmentNo")
            .notEmpty().withMessage("Enrollment number is required"),
        body("enrollmentNo")
            .isInt().withMessage("Enrollment number must contain digits"),

        body("branch")
            .notEmpty().withMessage("Branch is required")
            .isIn(VALID_BRANCHES).withMessage(`Branch must be one of: ${VALID_BRANCHES.join(", ")}`),

        body("semester")
            .notEmpty().withMessage("Semester is required")
            .isInt({ min: 1, max: 8 }).withMessage("Semester must be between 1 and 8")
            .toInt(),

        body("batch")
            .notEmpty().withMessage("Batch is required")
            .trim()
            .matches(BATCH_REGEX).withMessage(BATCH_MSG),
    ];
};

const LoginValidator = () => {
    return [
        body("email")
            .optional({ checkFalsy: true })
            .isEmail().withMessage("Invalid email address")
            .trim(),

        body("enrollmentNo")
            .optional({ checkFalsy: true })
            .trim()
            .isInt().withMessage("Enrollment number must contain digits"),

        body().custom((_, { req }) => {
            if (!req.body.email && !req.body.enrollmentNo) {
                throw new Error("Email or enrollment number is required");
            }
            return true;
        }),

        body("password")
            .notEmpty().withMessage("Password is required"),
    ];
};

const offeringFieldValidators = (prefix = "") => [
    body(`${prefix}branch`)
        .notEmpty().withMessage("Branch is required")
        .isIn(VALID_BRANCHES).withMessage(`Branch must be one of: ${VALID_BRANCHES.join(", ")}`),

    body(`${prefix}semester`)
        .notEmpty().withMessage("Semester is required")
        .isInt({ min: 1, max: 8 }).withMessage("Semester must be between 1 and 8"),

    body(`${prefix}batch`)
        .notEmpty().withMessage("Batch is required")
        .trim()
        .matches(BATCH_REGEX).withMessage(BATCH_MSG),
];

const electiveFieldValidators = (prefix = "") => [
    body(`${prefix}pce`)
        .optional()
        .isBoolean().withMessage("PCE must be a boolean")
        .toBoolean(),
    body(`${prefix}oae`)
        .optional()
        .isBoolean().withMessage("OAE must be a boolean")
        .toBoolean(),
];

const createSubjectValidator = () => {
    return [
        body("name")
            .notEmpty().withMessage("Subject name is required")
            .trim(),
        ...offeringFieldValidators(),
        ...electiveFieldValidators(),
    ];
};

const addOfferingsValidator = () => {
    return [
        body()
            .isArray({ min: 1 }).withMessage("Offerings must be a non-empty array"),
        ...offeringFieldValidators("*."),
        ...electiveFieldValidators("*."),
    ];
};

export {
    UserRegisterValidator,
    LoginValidator,
    createSubjectValidator,
    addOfferingsValidator,
};
