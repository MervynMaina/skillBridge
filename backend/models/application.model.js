import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true,
        },
        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        employer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        coverNote: {
            type: String,
            trim: true,
            default: "",
        },
        status: {
            type: String,
            enum: [
                "pending",
                "reviewed",
                "shortlisted",
                "rejected",
                "accepted",
                "declined",
                "withdrawn",
            ],
            default: "pending",
        },
    },
    { timestamps: true }
);

// Prevent a job seeker from applying twice to the same job
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

export default Application;