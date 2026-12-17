import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

const STATUS_BADGES = {
    pending: "bg-secondary-subtle text-dark",
    reviewed: "bg-info-subtle text-dark",
    shortlisted: "bg-primary-subtle text-primary",
    rejected: "bg-danger-subtle text-danger",
    accepted: "bg-success-subtle text-success",
    declined: "bg-warning-subtle text-dark",
    withdrawn: "bg-light text-muted border",
};

const JobSeekerApplication = () => {
    const backendLink = useSelector((state) => state.prod.link);

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        const fetchMyApplications = async () => {
            try {
                setLoading(true);
                setErrorMsg("");
                const { data } = await axios.get(
                    `${backendLink}/api/v1/jobseeker/my-applications`,
                    { withCredentials: true }
                );
                if (data.success) {
                    setApplications(data.applications || []);
                } else {
                    setErrorMsg(data.message || "Could not load your applications.");
                }
            } catch (err) {
                setErrorMsg(
                    err.response?.data?.message || "Failed to load your applications."
                );
            } finally {
                setLoading(false);
            }
        };

        if (backendLink) {
            fetchMyApplications();
        }
    }, [backendLink]);

    const handleAction = async (applicationId, action) => {
        try {
            setBusyId(applicationId);
            const { data } = await axios.patch(
                `${backendLink}/api/v1/jobseeker/applications/${applicationId}/respond`,
                { action },
                { withCredentials: true }
            );
            if (data.success && data.application) {
                toast.success(data.message);
                setApplications((prev) =>
                    prev.map((app) =>
                        app._id === applicationId ? data.application : app
                    )
                );
            }
        } catch (err) {
            toast.error(
                err.response?.data?.message || "Could not update application"
            );
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="p-3">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">My Applications</h3>
                <p className="text-muted mb-0">
                    Track the jobs you have applied for, respond to offers, or withdraw pending applications.
                </p>
            </div>

            {errorMsg && (
                <div className="alert alert-danger" role="alert">
                    {errorMsg}
                </div>
            )}

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead className="table-light">
                        <tr>
                            <th>#</th>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Location</th>
                            <th>Date Applied</th>
                            <th>Status</th>
                            <th className="text-end">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="text-center py-5">
                                    <p className="text-muted small mb-0">
                                        Loading your applications...
                                    </p>
                                </td>
                            </tr>
                        ) : applications.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="text-center py-5">
                                    <h6 className="fw-semibold">No applications yet</h6>
                                    <p className="text-muted small mb-0">
                                        Jobs you apply for will appear here.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            applications.map((app, index) => {
                                const job = app.job;
                                const isJobClosed = !job || job.isPublished === false;
                                const status = app.status || "pending";
                                const formattedDate = app.createdAt
                                    ? new Date(app.createdAt).toLocaleDateString()
                                    : "—";

                                return (
                                    <tr key={app._id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <div className="fw-semibold">
                                                {job?.jobTitle || "Listing Removed"}
                                            </div>
                                            {isJobClosed && (
                                                <span className="badge bg-warning-subtle text-warning-emphasis mt-1">
                                                    {job ? "Listing Unpublished" : "Listing Removed"}
                                                </span>
                                            )}
                                        </td>
                                        <td>{job?.companyName || "N/A"}</td>
                                        <td>{job?.location || "N/A"}</td>
                                        <td>{formattedDate}</td>
                                        <td>
                                            <span
                                                className={`badge text-capitalize px-3 py-2 ${STATUS_BADGES[status] ||
                                                    "bg-secondary-subtle text-dark"
                                                    }`}
                                            >
                                                {status}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            {["pending", "reviewed"].includes(status) && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    disabled={busyId === app._id}
                                                    onClick={() =>
                                                        handleAction(app._id, "withdraw")
                                                    }
                                                >
                                                    Withdraw
                                                </button>
                                            )}

                                            {status === "shortlisted" && (
                                                <div className="d-inline-flex gap-2">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-success"
                                                        disabled={
                                                            busyId === app._id || isJobClosed
                                                        }
                                                        title={
                                                            isJobClosed
                                                                ? "Listing is currently unpublished"
                                                                : "Accept this offer"
                                                        }
                                                        onClick={() =>
                                                            handleAction(app._id, "accept")
                                                        }
                                                    >
                                                        Accept Offer
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-secondary"
                                                        disabled={busyId === app._id}
                                                        onClick={() =>
                                                            handleAction(app._id, "decline")
                                                        }
                                                    >
                                                        Decline
                                                    </button>
                                                </div>
                                            )}

                                            {["rejected", "accepted", "declined", "withdrawn"].includes(
                                                status
                                            ) && (
                                                    <span className="text-muted small">—</span>
                                                )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default JobSeekerApplication;