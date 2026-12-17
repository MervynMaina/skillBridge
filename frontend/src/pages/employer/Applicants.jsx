import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";

const STATUS_BADGES = {
    pending: "bg-secondary-subtle text-dark",
    reviewed: "bg-info-subtle text-dark",
    shortlisted: "bg-success-subtle text-success",
    rejected: "bg-danger-subtle text-danger",
};

const Applicants = () => {
    const backendLink = useSelector((state) => state.prod.link);

    const [applications, setApplications] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState("all");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplicants = async () => {
            try {
                setLoading(true);
                const { data } = await axios.get(
                    `${backendLink}/api/v1/employer/applicants`,
                    { withCredentials: true }
                );
                if (data.success) {
                    setApplications(data.applications || []);
                }
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Failed to load applicants"
                );
            } finally {
                setLoading(false);
            }
        };

        if (backendLink) {
            fetchApplicants();
        }
    }, [backendLink]);

    const handleStatusChange = async (applicationId, status) => {
        try {
            const { data } = await axios.patch(
                `${backendLink}/api/v1/employer/applicants/${applicationId}/status`,
                { status },
                { withCredentials: true }
            );
            if (data.success && data.application) {
                setApplications((prev) =>
                    prev.map((app) => (app._id === applicationId ? data.application : app))
                );
                toast.success(data.message || "Status updated");
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update status"
            );
        }
    };

    // Unique jobs present in applications for quick filtering
    const jobOptions = Array.from(
        new Map(
            applications
                .filter((app) => app.job?._id)
                .map((app) => [app.job._id, app.job])
        ).values()
    );

    const filteredApplications =
        selectedJobId === "all"
            ? applications
            : applications.filter((app) => app.job?._id === selectedJobId);

    return (
        <div className="p-3">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">Applicants</h3>
                <p className="text-muted mb-0">
                    Review candidates who have applied for your jobs.
                </p>
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                <div>
                    <h5 className="fw-semibold mb-1">All Applicants</h5>
                    <small className="text-muted">
                        Manage applications and review potential candidates.
                    </small>
                </div>

                {jobOptions.length > 0 && (
                    <select
                        className="form-select w-auto"
                        value={selectedJobId}
                        onChange={(e) => setSelectedJobId(e.target.value)}
                    >
                        <option value="all">All Jobs ({applications.length})</option>
                        {jobOptions.map((job) => (
                            <option key={job._id} value={job._id}>
                                {job.jobTitle}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {loading ? (
                <div className="border rounded-3 p-4 text-center">
                    <p className="text-muted mb-0">Loading applicants...</p>
                </div>
            ) : filteredApplications.length === 0 ? (
                <div className="border rounded-3 p-4 text-center">
                    <h6 className="fw-semibold">No applications to display yet</h6>
                    <p className="text-muted mb-0">
                        Candidates who apply for your posted jobs will appear here.
                    </p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {filteredApplications.map((app) => {
                        const candidate = app.applicant || {};
                        const skills = candidate.skills || [];
                        const projects = candidate.projects || [];

                        return (
                            <div key={app._id} className="border rounded-3 p-3">
                                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                    <div>
                                        <h6 className="fw-bold mb-1">
                                            {candidate.fullname || "Applicant"}
                                        </h6>
                                        <div className="small text-muted">
                                            Applied for{" "}
                                            <strong className="text-dark">
                                                {app.job?.jobTitle || "Job"}
                                            </strong>
                                            {candidate.email ? ` • ${candidate.email}` : ""}
                                            {candidate.phone ? ` • ${candidate.phone}` : ""}
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-center gap-2">
                                        <span
                                            className={`badge px-3 py-2 text-capitalize ${STATUS_BADGES[app.status] ||
                                                "bg-secondary-subtle text-dark"
                                                }`}
                                        >
                                            {app.status}
                                        </span>

                                        <select
                                            className="form-select form-select-sm w-auto"
                                            value={app.status}
                                            onChange={(e) =>
                                                handleStatusChange(app._id, e.target.value)
                                            }
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="reviewed">Reviewed</option>
                                            <option value="shortlisted">Shortlisted</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </div>
                                </div>

                                {app.coverNote && (
                                    <p className="small bg-light rounded-2 p-2 mb-2">
                                        <strong>Cover Note:</strong> {app.coverNote}
                                    </p>
                                )}

                                {skills.length > 0 && (
                                    <div className="mb-2">
                                        <small className="text-muted d-block mb-1">Skills:</small>
                                        <div className="d-flex flex-wrap gap-1">
                                            {skills.map((skill) => (
                                                <span
                                                    key={skill._id || skill.name}
                                                    className="badge bg-light text-dark border fw-normal"
                                                >
                                                    {skill.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {projects.length > 0 && (
                                    <div>
                                        <small className="text-muted d-block mb-1">Projects:</small>
                                        <div className="d-flex flex-column gap-1">
                                            {projects.map((proj) => (
                                                <div
                                                    key={proj._id || proj.title}
                                                    className="small border-start border-2 ps-2"
                                                >
                                                    <strong>{proj.title}</strong> — {proj.description}
                                                    {proj.projectLink && (
                                                        <>
                                                            {" "}
                                                            <a
                                                                href={proj.projectLink}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                Link →
                                                            </a>
                                                        </>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Applicants;