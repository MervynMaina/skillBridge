import express from "express";
import {
    createJob,
    createUser,
    dashboardData,
    deleteJob,
    employerJobs,
    getEmployerApplicants,
    updateApplicationStatus,
    updateJob,
} from "../controllers/employer.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

const requireEmployer = [
    authMiddleware.verifyToken,
    authMiddleware.authorizeRole("employer"),
];

router.post("/register", createUser);
router.post("/post-job", ...requireEmployer, createJob);
router.get("/fetch-jobs", ...requireEmployer, employerJobs);
router.get("/dashboard-data", ...requireEmployer, dashboardData);
router.put("/update-job/:id", ...requireEmployer, updateJob);
router.delete("/delete-job/:id", ...requireEmployer, deleteJob);
router.get("/applicants", ...requireEmployer, getEmployerApplicants);
router.patch(
    "/applicants/:applicationId/status",
    ...requireEmployer,
    updateApplicationStatus
);

export default router;