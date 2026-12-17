import mongoose from "mongoose";
import User from "../models/user.model.js";
import Job from "../models/job.model.js";

export const fetchUsers = async (req, res) => {
    try {
        const jobSeeker = await User.find({ role: "jobseeker" }).select("-password");
        const employers = await User.find({ role: "employer" }).select("-password");

        return res.status(200).json({
            success: true,
            allUsers: {
                jobSeeker,
                employers,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const dashboardData = async (req, res) => {
    try {
        const [userData, employerData, jobData] = await Promise.all([
            User.countDocuments({ role: "jobseeker" }),
            User.countDocuments({ role: "employer" }),
            Job.countDocuments(),
        ]);

        return res.status(200).json({
            success: true,
            userData,
            employerData,
            jobData,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const toggleSuspendUser = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const targetUser = await User.findById(userId).select("-password");
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (targetUser.role === "admin") {
            return res.status(400).json({
                success: false,
                message: "Cannot suspend an admin account",
            });
        }

        targetUser.isSuspended = !targetUser.isSuspended;
        await targetUser.save();

        return res.status(200).json({
            success: true,
            message: targetUser.isSuspended
                ? "Account suspended"
                : "Account activated",
            user: targetUser,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update account status",
        });
    }
};

export const deleteUserAccount = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (targetUser.role === "admin") {
            return res.status(400).json({
                success: false,
                message: "Cannot delete an admin account",
            });
        }

        await User.findByIdAndDelete(userId);

        return res.status(200).json({
            success: true,
            message: "User account deleted",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete user account",
        });
    }
};

export const togglePublishJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID",
            });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            });
        }

        const nextPublished = !job.isPublished;
        job.isPublished = nextPublished;
        if (nextPublished && job.paymentStatus === "unpaid") {
            job.paymentStatus = "paid";
        }

        await job.save();

        return res.status(200).json({
            success: true,
            message: nextPublished ? "Job published" : "Job unpublished",
            job,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update job publish status",
        });
    }
};

export const deleteAdminJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID",
            });
        }

        const deletedJob = await Job.findByIdAndDelete(jobId);
        if (!deletedJob) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job deleted",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete job",
        });
    }
};
export const getAllAdminJobs = async (req, res) => {
    try {
        const jobs = await Job.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            jobs,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch admin jobs",
        });
    }
};