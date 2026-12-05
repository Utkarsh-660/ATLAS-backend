import mongoose, { Schema } from "mongoose";

const SubjectSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        offering: [
            {
                branch: {
                    type: String,
                    required: true,
                    trim: true,
                },
                semester: {
                    type: String,
                    required: true,
                    trim: true,
                },
                batch: {
                    type: String,
                    required: true,
                    trim: true,
                },
                pce: {
                    type: Boolean,
                    default: false,
                },
                oae: {
                    type: Boolean,
                    default: false,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

export const Subject = mongoose.model("Subject", SubjectSchema);
