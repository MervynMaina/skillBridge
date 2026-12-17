import { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const JobPost = () => {
    const [jobTitle, setJobTitle] = useState("");
    const [location, setLocation] = useState("");
    const [employmentType, setEmploymentType] = useState("");
    const [jobDescription, setDescription] = useState("");
    const [jobRequirements, setRequirements] = useState("");
    const [experience, setExperience] = useState("");
    const [deadline, setDeadline] = useState("");
    const [loading, setLoading] = useState(false);

    const backendLink = useSelector((state) => state.prod.link);
    const navigate = useNavigate();

    const createJob = async (e) => {
        e.preventDefault();
        const jobDetails = {
            jobTitle,
            location,
            employmentType,
            jobDescription,
            jobRequirements,
            experience,
            deadline,
        };

        try {
            setLoading(true);
            const response = await axios.post(
                `${backendLink}/api/v1/employer/post-job`,
                jobDetails,
                { withCredentials: true }
            );

            toast.success(response.data.message || "Job created successfully");
            navigate("/employer/jobs");
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to post job");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-3">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">Post a Job</h3>
                <p className="text-muted mb-0">
                    Create a job opportunity for candidates on SkillBridge.
                </p>
            </div>

            <form onSubmit={createJob}>
                <div className="border rounded-3 p-3">
                    <div className="mb-3">
                        <label className="form-label">Job Title</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Frontend Developer"
                            value={jobTitle}
                            onChange={(e) => setJobTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Location</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Nairobi, Kenya"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Employment Type</label>
                        <select
                            className="form-select"
                            value={employmentType}
                            onChange={(e) => setEmploymentType(e.target.value)}
                            required
                        >
                            <option value="">Select employment type</option>
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Contract">Contract</option>
                            <option value="Internship">Internship</option>
                            <option value="Temporary">Temporary</option>
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Job Description</label>
                        <textarea
                            className="form-control"
                            rows="4"
                            placeholder="Describe the role and responsibilities..."
                            value={jobDescription}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Requirements</label>
                        <textarea
                            className="form-control"
                            rows="4"
                            placeholder="List the required skills and qualifications..."
                            value={jobRequirements}
                            onChange={(e) => setRequirements(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Required Experience</label>
                        <select
                            className="form-select"
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            required
                        >
                            <option value="">Select experience level</option>
                            <option value="No experience">No experience</option>
                            <option value="Less than 1 year">Less than 1 year</option>
                            <option value="1-2 years">1-2 years</option>
                            <option value="3-5 years">3-5 years</option>
                            <option value="5+ years">5+ years</option>
                        </select>
                    </div>

                    <div className="mb-4">
                        <label className="form-label">Application Deadline</label>
                        <input
                            type="date"
                            className="form-control"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn text-white px-4"
                        style={{
                            backgroundColor: loading ? "#6c757d" : "#3368A0",
                        }}
                    >
                        {loading ? "Publishing Job . . ." : "Publish Job"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default JobPost;