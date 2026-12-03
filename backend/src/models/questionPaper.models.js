import mongoose, { Schema } from "mongoose";

const QuestionPaperSchema = new Schema(
    {
        subject: {
            type: Schema.Types.ObjectId,
            ref: "Subject",
            required: true,
        },

        examType: {
            type: String,
            enum: ["MidSem", "EndSem"],
            required: true,
        },

        year: {
            type: Number,
            required: true,
        },

        fileURL: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

const QuestionPaper = mongoose.model("QuestionPaper", QuestionPaperSchema);
export { QuestionPaper };
