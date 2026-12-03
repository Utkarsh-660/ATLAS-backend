import mongoose from "mongoose";
import { Schema } from "mongoose";

const UnitSchema = new Schema(
    {
        subject: {
            type: Schema.Types.ObjectId,
            ref: "Subject",
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        pdfs: [
            {
                pdfUrl: {
                    type: String,
                    default: "",
                },
                fileName: {
                    type: String,
                    default: "",
                },
                public_id: {
                    type: String,
                    default: "",
                },
            },
        ],
        unitNumber: {
            type: Number,
        },
    },
    {
        timestamps: true,
    }
);

export const Unit = mongoose.model("Unit", UnitSchema);
