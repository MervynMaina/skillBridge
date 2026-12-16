import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import toast from "react-hot-toast";

const ProtectedRoute = ({ allowedRoles }) => {
    const loggedIn = useSelector((state) => state.auth.isLoggedIn);
    const user = useSelector((state) => state.auth.user);
    const location = useLocation();

    useEffect(() => {
        if (!loggedIn || !user) {
            toast.error("You have to be logged in to access the dashboard");
        }
    }, [loggedIn, user]);

    // Check authentication
    if (!loggedIn || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check user role
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;