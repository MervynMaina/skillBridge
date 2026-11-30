import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { getDashboardPathByRole } from "../utils/roleRedirect";

const GuestRoute = () => {
    const { isLoggedIn, user, isInitialized } = useSelector((state) => state.auth);

    if (!isInitialized) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (isLoggedIn && user?.role) {
        return <Navigate to={getDashboardPathByRole(user.role)} replace />;
    }

    return <Outlet />;
};

export default GuestRoute;