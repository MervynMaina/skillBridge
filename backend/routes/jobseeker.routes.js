import express from "express";
import {
    createJobSeeker,
    fetchAllJobs,
    getPortfolio,
    addSkill,
    updateSkill,
    deleteSkill,
    addProject,
    updateProject,
    deleteProject,
    applyForJob,
    getMyApplications,
    respondToApplication,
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
router.put("/skills/:skillId", ...requireJobSeeker, updateSkill);
router.delete("/skills/:skillId", ...requireJobSeeker, deleteSkill);
router.post("/projects", ...requireJobSeeker, addProject);
router.put("/projects/:projectId", ...requireJobSeeker, updateProject);
router.delete("/projects/:projectId", ...requireJobSeeker, deleteProject);

// Job applications (protected for jobseekers)
router.post("/apply/:jobId", ...requireJobSeeker, applyForJob);
router.get("/my-applications", ...requireJobSeeker, getMyApplications);
router.patch("/applications/:applicationId/respond", ...requireJobSeeker, respondToApplication);

export default router;