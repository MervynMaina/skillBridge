import express from "express";
import {
    createJobSeeker,
    fetchAllJobs,
    getPortfolio,
    addSkill,
    deleteSkill,
    addProject,
    deleteProject,
} from "../controllers/jobseeker.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

const requireJobSeeker = [
    authMiddleware.verifyToken,
    authMiddleware.authorizeRole("jobseeker"),
];

router.post("/register", createJobSeeker);
router.get("/all-jobs", fetchAllJobs);

// Portfolio: Skills & Projects (protected for jobseekers)
router.get("/portfolio", ...requireJobSeeker, getPortfolio);
router.post("/skills", ...requireJobSeeker, addSkill);
router.delete("/skills/:skillId", ...requireJobSeeker, deleteSkill);
router.post("/projects", ...requireJobSeeker, addProject);
router.delete("/projects/:projectId", ...requireJobSeeker, deleteProject);

export default router;