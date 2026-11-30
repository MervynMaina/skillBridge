import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getDashboardPathByRole } from "../utils/roleRedirect";

const Unauthorized = () => {
    const user = useSelector((state) => state.auth.user);
    const dashboardPath = getDashboardPathByRole(user?.role);

    return (
        <div className="container my-5 py-5 text-center">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card border-0 shadow-sm p-4 p-lg-5">
                        <h1 className="display-4 fw-bold text-danger">403</h1>
                        <h3 className="fw-bold mb-3">Access Denied</h3>
                        <p className="text-muted mb-4">
                            You do not have permission to view this page with your current account role.
                        </p>
                        <div className="d-flex justify-content-center gap-3">
                            <Link to={dashboardPath} className="btn btn-primary">
                                Go to My Dashboard
                            </Link>
                            <Link to="/" className="btn btn-outline-secondary">
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Unauthorized;