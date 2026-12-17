import { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import JobCards from "../components/JobCards";
import { MdCancel } from "react-icons/md";

const AllJobs = () => {
    const backendLink = useSelector((state) => state.prod.link);

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const jobsPerPage = 6;

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                setError("");
                const { data } = await axios.get(
                    `${backendLink}/api/v1/jobseeker/all-jobs`,
                    { withCredentials: true }
                );
                if (data.success) {
                    setJobs(data.jobs || []);
                } else {
                    setError(data.message || "Failed to load jobs.");
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Could not load jobs. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        if (backendLink) {
            fetchJobs();
        }
    }, [backendLink]);

    const filteredJobs = jobs.filter((job) => {
        const title = (job?.jobTitle || "").toLowerCase();
        const company = (job?.companyName || "").toLowerCase();
        const jobLoc = (job?.location || "").toLowerCase();

        const searchMatch =
            company.includes(search.toLowerCase()) ||
            title.includes(search.toLowerCase());

        const locationMatch = jobLoc.includes(location.toLowerCase());
        return searchMatch && locationMatch;
    });

    const indexOfLastJob = currentPage * jobsPerPage;
    const indexOfFirstJob = indexOfLastJob - jobsPerPage;
    const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
    const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const previousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    return (
        <div>
            <div className="container my-3">
                <div className="row">
                    {/* Search Section */}
                    <div className="col-md-3">
                        <h5>Search through our job list.</h5>

                        <div className="card border-0 shadow-sm p-4">
                            <form>
                                <div className="mb-3">
                                    <label htmlFor="company-name">
                                        Search by job-title or Company name
                                    </label>
                                    <input
                                        id="company-name"
                                        type="text"
                                        placeholder="e.g Developer or Safaricom"
                                        className="form-control my-2"
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="company-location">
                                        Search by Company Location
                                    </label>
                                    <input
                                        id="company-location"
                                        type="text"
                                        placeholder="e.g Waiyaki Way"
                                        className="form-control my-2"
                                        value={location}
                                        onChange={(e) => {
                                            setLocation(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    />
                                </div>

                                <div className="mb-3">
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-sm w-50"
                                        onClick={() => {
                                            setSearch("");
                                            setLocation("");
                                            setCurrentPage(1);
                                        }}
                                    >
                                        Clear Search{" "}
                                        <span className="ms-2">
                                            <MdCancel />
                                        </span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Jobs Section */}
                    <div className="col-md-9">
                        <h6 className="text-primary my-3">
                            {filteredJobs.length} job(s) found
                        </h6>

                        {loading && (
                            <div className="text-success fw-bold">
                                Loading jobs . . .
                            </div>
                        )}

                        {error && (
                            <div className="text-danger fw-bold">{error}</div>
                        )}

                        <JobCards allJobs={currentJobs} />

                        {!loading &&
                            !error &&
                            filteredJobs.length === 0 && (
                                <div className="text-center p-4">
                                    <h3 className="fw-semibold">
                                        No jobs found
                                    </h3>
                                    <p className="text-muted">
                                        Try adjusting your search or filter
                                        criteria to find what you're looking
                                        for.
                                    </p>
                                </div>
                            )}

                        {!loading && !error && totalPages > 1 && (
                            <div className="d-flex justify-content-center align-items-center gap-3 my-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={previousPage}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </button>

                                <span className="fw-semibold">
                                    Page {currentPage} of {totalPages}
                                </span>

                                <button
                                    className="btn btn-primary"
                                    onClick={nextPage}
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AllJobs;