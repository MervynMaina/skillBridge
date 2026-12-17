import { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import JobCards from "../../../components/JobCards";

const JobSection = () => {
    const backendLink = useSelector((state) => state.prod.link);

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPublishedJobs = async () => {
            if (!backendLink) return;

            try {
                setLoading(true);
                setError("");
                const response = await axios.get(
                    `${backendLink}/api/v1/jobseeker/all-jobs`,
                    { withCredentials: true }
                );
                const publishedJobs = response?.data?.jobs || [];
                setJobs(publishedJobs.slice(0, 6));
            } catch (err) {
                setError(
                    err?.response?.data?.message ||
                    "Could not load published jobs right now."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPublishedJobs();
    }, [backendLink]);

    return (
        <div>
            <div className="container my-2">
                <h4 className="text-center mb-2">
                    Latest{" "}
                    <span className="border-bottom border-3 border-primary p-1">
                        Job
                    </span>{" "}
                    Vacancies
                </h4>
                <p className="text-muted text-center">
                    We have a wide range of jobs, click on one to apply.
                </p>

                {error && <div className="text-danger text-center my-2">{error}</div>}

                {loading && (
                    <div className="d-flex justify-content-center align-items-center gap-2 text-success fw-semibold my-3">
                        <div className="spinner-border spinner-border-sm" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <span>Loading Jobs, Please wait...</span>
                    </div>
                )}

                {!loading && !error && (
                    jobs.length > 0 ? (
                        <JobCards allJobs={jobs} />
                    ) : (
                        <p className="text-muted text-center my-4">
                            No published vacancies available at the moment.
                        </p>
                    )
                )}
            </div>
        </div>
    );
};

export default JobSection;