import express from "express";
import {
    dashboardData,
    deleteAdminJob,
    deleteUserAccount,
    fetchUsers,
    getAllAdminJobs,
    togglePublishJob,
    toggleSuspendUser,
} from "../controllers/admin.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

const requireAdmin = [
    authMiddleware.verifyToken,
    authMiddleware.authorizeRole("admin"),
];

router.get("/all-users", ...requireAdmin, fetchUsers);
router.get("/all-jobs", ...requireAdmin, getAllAdminJobs);
router.get("/dashboard", ...requireAdmin, dashboardData);
router.patch("/users/:userId/toggle-suspend", ...requireAdmin, toggleSuspendUser);
router.delete("/users/:userId", ...requireAdmin, deleteUserAccount);
router.patch("/jobs/:jobId/publish", ...requireAdmin, togglePublishJob);
router.delete("/jobs/:jobId", ...requireAdmin, deleteAdminJob);

export default router;