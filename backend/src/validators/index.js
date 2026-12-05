
import { body } from "express-validator";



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
            .isIn(["AI-ML", "IIOT", "AI-DS", "AR"]).withMessage("Branch must be one of: AI-ML, IIOT, AI-DS, AR"),

        body("semester")
            .notEmpty().withMessage("Semester is required")
            .isInt({ min: 1, max: 8 }).withMessage("Semester must be between 1 and 8")
            .toInt(),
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

const VALID_BRANCHES = ["AI-ML", "IIOT", "AI-DS", "AR"];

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
        .matches(/^\d{4}(?:-\d{4})?$/).withMessage("Batch must be a 4-digit year or a year range"),
];

const createSubjectValidator = () => {
    return [
        body("name")
            .notEmpty().withMessage("Subject name is required")
            .trim(),
        ...offeringFieldValidators(),
    ];
};

const addOfferingsValidator = () => {
    return [
        body()
            .isArray({ min: 1 }).withMessage("Offerings must be a non-empty array"),
        ...offeringFieldValidators("*."),
    ];
};

export {
    UserRegisterValidator,
    LoginValidator,
    createSubjectValidator,
    addOfferingsValidator,
};
