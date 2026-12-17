import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState(null);
    const [busyJobId, setBusyJobId] = useState(null);

    const backendLink = useSelector((state) => state.prod.link);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                const response = await axios.get(
                    `${backendLink}/api/v1/admin/all-jobs`,
                    { withCredentials: true }
                );
                setJobs(response?.data?.jobs || []);
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Failed to fetch jobs"
                );
            } finally {
                setLoading(false);
            }
        };

        if (backendLink) {
            fetchJobs();
        }
    }, [backendLink]);

    const handleTogglePublish = async (jobId) => {
        try {
            setBusyJobId(jobId);
            const { data } = await axios.patch(
                `${backendLink}/api/v1/admin/jobs/${jobId}/publish`,
                {},
                { withCredentials: true }
            );
            if (data.success && data.job) {
                toast.success(data.message);
                setJobs((prev) =>
                    prev.map((j) => (j._id === jobId ? data.job : j))
                );
                if (selectedJob?._id === jobId) {
                    setSelectedJob(data.job);
                }
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update publish status"
            );
        } finally {
            setBusyJobId(null);
        }
    };

    const handleDeleteJob = async (jobId) => {
        try {
            setBusyJobId(jobId);
            const { data } = await axios.delete(
                `${backendLink}/api/v1/admin/jobs/${jobId}`,
                { withCredentials: true }
            );
            if (data.success) {
                toast.success(data.message);
                setJobs((prev) => prev.filter((j) => j._id !== jobId));
                if (selectedJob?._id === jobId) {
                    setSelectedJob(null);
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete job");
        } finally {
            setBusyJobId(null);
        }
    };

    return (
        <div className="p-3">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">Manage Jobs</h3>
                <p className="text-muted mb-0">
                    View and manage job opportunities posted on SkillBridge.
                </p>
            </div>

            <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                <div>
                    <h5 className="fw-semibold mb-1">Posted Jobs</h5>
                    <small className="text-muted">
                        Review available opportunities and their details.
                    </small>
                </div>
                <button
                    type="button"
                    className="btn btn-sm text-white"
                    style={{ backgroundColor: "#133458" }}
                >
                    All Jobs ({jobs.length})
                </button>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-2">Loading jobs...</p>
                </div>
            ) : jobs.length > 0 ? (
                <div className="row g-3">
                    {jobs.map((job) => (
                        <div className="col-12" key={job._id}>
                            <div className="card border-0 shadow-sm rounded-3">
                                <div className="card-body p-4">
                                    <div className="row align-items-center g-3">
                                        <div className="col-lg-8">
                                            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                                <h5 className="fw-bold mb-0">{job.jobTitle}</h5>
                                                {job.isPublished ? (
                                                    <span className="badge bg-success bg-opacity-10 text-success px-3 py-2">
                                                        Published
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-secondary bg-opacity-10 text-secondary px-3 py-2">
                                                        Unpublished
                                                    </span>
                                                )}
                                            </div>

                                            <div className="text-muted small mb-2">
                                                <i className="bi bi-building me-2"></i>
                                                {job?.companyName}
                                            </div>

                                            <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
                                                <span>
                                                    <i className="bi bi-geo-alt me-1"></i>
                                                    {job.location}
                                                </span>
                                                <span>
                                                    <i className="bi bi-clock me-1"></i>
                                                    {job.experience}
                                                </span>
                                                <span>
                                                    <i className="bi bi-briefcase me-1"></i>
                                                    {job.employmentType}
                                                </span>
                                            </div>

                                            <p
                                                className="text-muted mb-0"
                                                style={{ lineHeight: "1.7" }}
                                            >
                                                {job.jobDescription?.slice(0, 150)}
                                                {job.jobDescription?.length > 150 && "..."}
                                            </p>
                                        </div>

                                        <div className="col-lg-4">
                                            <div className="d-flex flex-column align-items-lg-end gap-2">
                                                <div>
                                                    <small className="text-muted d-block mb-1">
                                                        Payment Status
                                                    </small>
                                                    {job.paymentStatus === "paid" ? (
                                                        <span className="badge bg-success bg-opacity-10 text-success px-3 py-2">
                                                            <i className="bi bi-check-circle me-1"></i>
                                                            Paid
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-warning bg-opacity-10 text-warning px-3 py-2">
                                                            <i className="bi bi-exclamation-circle me-1"></i>
                                                            Pending Payment
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="d-flex flex-wrap justify-content-lg-end gap-2 mt-1">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-success"
                                                        disabled={busyJobId === job._id}
                                                        onClick={() => handleTogglePublish(job._id)}
                                                    >
                                                        {job.isPublished ? "Unpublish" : "Publish"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => setSelectedJob(job)}
                                                    >
                                                        View Details
                                                        <i className="bi bi-arrow-right ms-1"></i>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        disabled={busyJobId === job._id}
                                                        onClick={() => handleDeleteJob(job._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="border rounded-3 p-4 text-center">
                    <i className="bi bi-briefcase fs-1 text-muted"></i>
                    <h6 className="fw-semibold mt-3">No jobs to display yet</h6>
                    <p className="text-muted mb-0">No jobs have been posted yet.</p>
                </div>
            )}

            {selectedJob && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
                >
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold mb-0">
                                        {selectedJob.jobTitle}
                                    </h5>
                                    <small className="text-muted">
                                        {selectedJob.companyName} • {selectedJob.location}
                                    </small>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setSelectedJob(null)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <p className="mb-2">
                                    <strong>Employment Type:</strong> {selectedJob.employmentType}
                                </p>
                                <p className="mb-2">
                                    <strong>Experience:</strong> {selectedJob.experience}
                                </p>
                                {selectedJob.deadline && (
                                    <p className="mb-3">
                                        <strong>Deadline:</strong>{" "}
                                        {new Date(selectedJob.deadline).toLocaleDateString()}
                                    </p>
                                )}
                                <h6 className="fw-semibold">Description</h6>
                                <p className="text-muted">{selectedJob.jobDescription}</p>
                                <h6 className="fw-semibold">Requirements</h6>
                                <p className="text-muted mb-0">{selectedJob.jobRequirements}</p>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setSelectedJob(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Jobs;