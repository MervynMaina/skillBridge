import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const authMiddleware = {
    verifyToken: async (req, res, next) => {
        const token = req.cookies?.sBridge;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "You have to be logged in First"
            });
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.userId);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }

            if (user.isSuspended) {
                return res.status(403).json({
                    success: false,
                    message: "Your account has been suspended. Contact support.",
                });
            }

            req.user = user;
            next();
        } catch (error) {
            if (error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError") {
                return res.status(401).json({
                    success: false,
                    message: "Invalid or expired session. Please log in again.",
                });
            }
            return res.status(500).json({
                success: false,
                message: "Something went wrong"
            });
        }
    },
    authorizeRole: (role) => {
        return (req, res, next) => {
            if (!req.user || req.user.role !== role) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorised Permission"
                });
            }
            next();
        };
    }
};