import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

const JobDetailsEditPage = () => {
    const backendLink = useSelector((state) => state.prod.link);
    const { id } = useParams();
    const redirect = useNavigate();

    const [jobTitle, setTitle] = useState("");
    const [location, setLocation] = useState("");
    const [jobDescription, setDescription] = useState("");
    const [jobRequirements, setRequirements] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                const response = await axios.get(
                    `${backendLink}/api/v1/auth/job-details/${id}`,
                    { withCredentials: true }
                );

                // Support either response.data.jobDetails or response.data.jobInfo
                const jobData =
                    response?.data?.jobDetails || response?.data?.jobInfo || {};

                setTitle(jobData.jobTitle || "");
                setLocation(jobData.location || "");
                setDescription(jobData.jobDescription || "");
                setRequirements(jobData.jobRequirements || "");
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Cannot fetch job details"
                );
            }
        };

        if (id && backendLink) {
            fetchJobDetails();
        }
    }, [backendLink, id]);

    const updateJobDetails = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const jobData = {
            jobTitle,
            location,
            jobDescription,
            jobRequirements,
        };

        try {
            const response = await axios.put(
                `${backendLink}/api/v1/employer/update-job/${id}`,
                jobData,
                { withCredentials: true }
            );

            toast.success(response?.data?.message || "Job updated successfully");
            redirect("/employer/jobs");
        } catch (error) {
            toast.error(error.response?.data?.message || "Cannot update job");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <div className="card shadow-sm p-3">
                <form onSubmit={updateJobDetails}>
                    <div className="mb-3">
                        <label className="form-label mb-2">Job Title</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Job Title"
                            value={jobTitle}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label mb-2">Location</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Location"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Job Description</label>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setDescription(e.target.value)}
                            className="form-control"
                            rows="4"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Job Requirements</label>
                        <textarea
                            value={jobRequirements}
                            onChange={(e) => setRequirements(e.target.value)}
                            className="form-control"
                            rows="4"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                        >
                            {submitting ? "Updating..." : "Update Job"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default JobDetailsEditPage;