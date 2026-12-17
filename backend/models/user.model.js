import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    technologies: {
        type: [String],
        default: [],
    },
    projectLink: {
        type: String,
        trim: true,
        default: "",
    },
});

const skillSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
});

const userSchema = new mongoose.Schema(
    {
        fullname: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            trim: true,
            unique: true,
            lowercase: true,
        },
        phone: {
            type: String,
            required: true,
            unique: true,
        },
        location: {
            type: String,
            trim: true,
        },
        avatar: {
            type: String,
        },
        password: {
            type: String,
            required: true,
            trim: true,
            select: false,
        },
        role: {
            type: String,
            enum: ["admin", "employer", "jobseeker"],
            default: "jobseeker",
        },
        isSuspended: {
            type: Boolean,
            default: false,
        },
        skills: {
            type: [skillSchema],
            default: [],
        },
        projects: {
            type: [projectSchema],
            default: [],
        },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;