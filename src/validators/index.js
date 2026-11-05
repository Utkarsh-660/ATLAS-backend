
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

        body("branch")
            .notEmpty().withMessage("Branch is required")
            .isIn(["AI-ML", "IIOT", "AI-DS", "AR"]).withMessage("Branch must be one of: AI-ML, IIOT, AI-DS, AR"),
    ];
};

const LoginValidator = () => {
    return [
        body("email")
            .isEmail().withMessage("Invalid email address")
            .notEmpty().withMessage("Email is required")
            .trim(),

        body("enrollmentNo")
            .notEmpty().withMessage("Enrollment number is required"),

        body("password")
            .notEmpty().withMessage("Password is required"),
    ];
};

export { UserRegisterValidator, LoginValidator };
