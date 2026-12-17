import { Link, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";

const JobDetails = () => {
    const { id } = useParams();
    const [loadingJob, setLoadingJob] = useState(true);
    const [applying, setApplying] = useState(false);
    const [hasApplied, setHasApplied] = useState(false);
    const [coverNote, setCoverNote] = useState("");
    const [job, setJob] = useState(null);

    const backendLink = useSelector((state) => state.prod.link);
    const status = useSelector((state) => state.auth.isLoggedIn);
    const user = useSelector((state) => state.auth.user);

    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                setLoadingJob(true);
                const response = await axios.get(
                    `${backendLink}/api/v1/auth/job-details/${id}`,
                    { withCredentials: true }
                );
                setJob(response?.data.jobDetails || null);
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Cannot fetch job details"
                );
                console.log(error);
            } finally {
                setLoadingJob(false);
            }
        };

        if (backendLink && id) {
            fetchJobDetails();
        }
    }, [backendLink, id]);

    useEffect(() => {
        const checkExistingApplication = async () => {
            if (!backendLink || !id || !status || user?.role !== "jobseeker") {
                return;
            }
            try {
                const { data } = await axios.get(
                    `${backendLink}/api/v1/jobseeker/my-applications`,
                    { withCredentials: true }
                );
                if (data.success && Array.isArray(data.applications)) {
                    const already = data.applications.some(
                        (app) => (app.job?._id || app.job) === id
                    );
                    setHasApplied(already);
                }
            } catch {
                // Ignore silent pre-check errors
            }
        };

        checkExistingApplication();
    }, [backendLink, id, status, user?.role]);

    const handleApply = async (e) => {
        e.preventDefault();
        if (applying || hasApplied) return;

        try {
            setApplying(true);
            const { data } = await axios.post(
                `${backendLink}/api/v1/jobseeker/apply/${id}`,
                { coverNote },
                { withCredentials: true }
            );
            if (data.success) {
                setHasApplied(true);
                toast.success(data.message || "Application submitted!");
            }
        } catch (error) {
            const msg =
                error.response?.data?.message || "Could not submit application";
            if (error.response?.status === 409) {
                setHasApplied(true);
            }
            toast.error(msg);
        } finally {
            setApplying(false);
        }
    };

    if (loadingJob) {
        return (
            <div className="container my-5">
                <p className="text-muted">Loading job details...</p>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="container my-5">
                <p className="text-muted">Job not found.</p>
                <Link to="/jobs" className="btn btn-outline-primary btn-sm">
                    Back to Jobs
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="container my-4">
                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="card p-4 shadow-sm border-0 rounded-3">
                            <h5 className="fw-bold mb-1">{job.companyName}</h5>
                            <p className="text-muted small mb-2">{job.location}</p>
                            <h4 className="fw-bold mb-2">{job.jobTitle}</h4>

                            <div className="d-flex flex-wrap gap-2 mb-2">
                                {job.employmentType && (
                                    <span className="badge bg-light text-dark border px-3 py-2">
                                        {job.employmentType}
                                    </span>
                                )}
                                {job.experience && (
                                    <span className="badge bg-light text-dark border px-3 py-2">
                                        Experience: {job.experience}
                                    </span>
                                )}
                                {job.deadline && (
                                    <span className="badge bg-light text-dark border px-3 py-2">
                                        Deadline:{" "}
                                        {new Date(job.deadline).toLocaleDateString()}
                                    </span>
                                )}
                            </div>

                            <hr className="my-3" />

                            <h6 className="fw-semibold">Job Description</h6>
                            <p className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                                {job.jobDescription}
                            </p>

                            <h6 className="fw-semibold mt-3">Requirements</h6>
                            <p className="text-secondary mb-0" style={{ whiteSpace: "pre-line" }}>
                                {job.jobRequirements}
                            </p>
                        </div>
                    </div>

                    <div className="col-lg-4">
                        {status && user?.role === "jobseeker" ? (
                            <div className="card shadow-sm border-0 rounded-3 p-4">
                                <h5 className="fw-bold mb-1">Ready For Your New Job</h5>
                                <p className="text-muted small mb-3">
                                    Submit your application below.
                                </p>

                                {hasApplied ? (
                                    <div className="alert alert-success py-2 small mb-0">
                                        You have already applied for this job.
                                    </div>
                                ) : (
                                    <form onSubmit={handleApply}>
                                        <div className="mb-3">
                                            <label className="form-label small">
                                                Cover Note (Optional)
                                            </label>
                                            <textarea
                                                rows="3"
                                                className="form-control form-control-sm"
                                                placeholder="Briefly highlight why you're a great fit..."
                                                value={coverNote}
                                                onChange={(e) =>
                                                    setCoverNote(e.target.value)
                                                }
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={applying}
                                            className="btn btn-primary w-100"
                                        >
                                            {applying
                                                ? "Submitting..."
                                                : "Apply Now"}
                                        </button>
                                    </form>
                                )}
                            </div>
                        ) : !status ? (
                            <div className="card shadow-sm border-0 rounded-3 p-4">
                                <h5 className="fw-bold mb-2">Interested in This Role?</h5>
                                <p className="text-muted small mb-3">
                                    Sign in or create a job seeker account to apply and track your application status.
                                </p>
                                <div className="d-grid gap-2">
                                    <Link to="/login" className="btn btn-primary">
                                        Sign In to Apply
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="btn btn-outline-primary"
                                    >
                                        Create Account
                                    </Link>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetails;