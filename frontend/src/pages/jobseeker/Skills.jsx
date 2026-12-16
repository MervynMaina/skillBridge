import { useEffect, useState } from "react";
import axios from "axios";
import { MdCode, MdSchool, MdDelete } from "react-icons/md";

const API_BASE =
    window.location.hostname === "localhost"
        ? "http://localhost:5001/api/v1"
        : "https://skillbridge-1-puf1.onrender.com/api/v1";

const Skills = () => {
    const [skills, setSkills] = useState([]);
    const [projects, setProjects] = useState([]);
    const [skillName, setSkillName] = useState("");

    const [projectForm, setProjectForm] = useState({
        title: "",
        description: "",
        technologies: "",
        projectLink: "",
    });

    const [loading, setLoading] = useState(true);
    const [submittingSkill, setSubmittingSkill] = useState(false);
    const [submittingProject, setSubmittingProject] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);

    const fetchPortfolio = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${API_BASE}/jobseeker/portfolio`, {
                withCredentials: true,
            });
            if (data.success) {
                setSkills(data.skills || []);
                setProjects(data.projects || []);
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Could not load your portfolio.",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPortfolio();
    }, []);

    const handleAddSkill = async (e) => {
        e.preventDefault();
        if (!skillName.trim()) return;

        try {
            setSubmittingSkill(true);
            setStatusMessage(null);
            const { data } = await axios.post(
                `${API_BASE}/jobseeker/skills`,
                { name: skillName },
                { withCredentials: true }
            );
            if (data.success) {
                setSkills(data.skills || []);
                setSkillName("");
                setStatusMessage({ type: "success", text: "Skill added!" });
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Failed to add skill.",
            });
        } finally {
            setSubmittingSkill(false);
        }
    };

    const handleDeleteSkill = async (skillId) => {
        try {
            setStatusMessage(null);
            const { data } = await axios.delete(
                `${API_BASE}/jobseeker/skills/${skillId}`,
                { withCredentials: true }
            );
            if (data.success) {
                setSkills(data.skills || []);
                setStatusMessage({ type: "success", text: "Skill removed." });
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Failed to remove skill.",
            });
        }
    };

    const handleProjectChange = (e) => {
        const { name, value } = e.target;
        setProjectForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleAddProject = async (e) => {
        e.preventDefault();
        if (!projectForm.title.trim() || !projectForm.description.trim()) return;

        try {
            setSubmittingProject(true);
            setStatusMessage(null);
            const { data } = await axios.post(
                `${API_BASE}/jobseeker/projects`,
                projectForm,
                { withCredentials: true }
            );
            if (data.success) {
                setProjects(data.projects || []);
                setProjectForm({
                    title: "",
                    description: "",
                    technologies: "",
                    projectLink: "",
                });
                setStatusMessage({ type: "success", text: "Project added!" });
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Failed to add project.",
            });
        } finally {
            setSubmittingProject(false);
        }
    };

    const handleDeleteProject = async (projectId) => {
        try {
            setStatusMessage(null);
            const { data } = await axios.delete(
                `${API_BASE}/jobseeker/projects/${projectId}`,
                { withCredentials: true }
            );
            if (data.success) {
                setProjects(data.projects || []);
                setStatusMessage({ type: "success", text: "Project removed." });
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Failed to remove project.",
            });
        }
    };

    return (
        <div className="p-3">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">My Skills & Projects</h3>
                <p className="text-muted mb-0">
                    Showcase your skills and completed projects to potential employers.
                </p>
            </div>

            {statusMessage && (
                <div
                    className={`alert alert-${statusMessage.type} alert-dismissible fade show`}
                    role="alert"
                >
                    {statusMessage.text}
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={() => setStatusMessage(null)}
                    ></button>
                </div>
            )}

            <div className="border rounded-3 p-3 mb-4">
                <h5 className="fw-semibold mb-3">
                    <MdSchool size={22} className="me-2" />
                    Add New Skill
                </h5>

                <form onSubmit={handleAddSkill}>
                    <div className="mb-3">
                        <label className="form-label">Skill Name</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. React, PHP, UI Design"
                            value={skillName}
                            onChange={(e) => setSkillName(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submittingSkill}
                        className="btn text-white"
                        style={{ backgroundColor: "#3368A0" }}
                    >
                        {submittingSkill ? "Adding..." : "Add Skill"}
                    </button>
                </form>
            </div>

            <div className="border rounded-3 p-3 mb-4">
                <h5 className="fw-semibold mb-3">
                    <MdCode size={22} className="me-2" />
                    Add New Project
                </h5>

                <form onSubmit={handleAddProject}>
                    <div className="mb-3">
                        <label className="form-label">Project Title</label>
                        <input
                            type="text"
                            name="title"
                            className="form-control"
                            placeholder="e.g. Job Application System"
                            value={projectForm.title}
                            onChange={handleProjectChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Project Description</label>
                        <textarea
                            name="description"
                            className="form-control"
                            rows="3"
                            placeholder="Describe your project..."
                            value={projectForm.description}
                            onChange={handleProjectChange}
                            required
                        ></textarea>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Technologies Used</label>
                        <input
                            type="text"
                            name="technologies"
                            className="form-control"
                            placeholder="e.g. React, Node.js, MongoDB"
                            value={projectForm.technologies}
                            onChange={handleProjectChange}
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Project Link (Optional)</label>
                        <input
                            type="url"
                            name="projectLink"
                            className="form-control"
                            placeholder="https://github.com/username/project"
                            value={projectForm.projectLink}
                            onChange={handleProjectChange}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submittingProject}
                        className="btn text-white"
                        style={{ backgroundColor: "#3368A0" }}
                    >
                        {submittingProject ? "Adding..." : "Add Project"}
                    </button>
                </form>
            </div>

            <div className="mb-4">
                <h5 className="fw-semibold mb-3">My Skills</h5>

                <div className="border rounded-3 p-3">
                    {loading ? (
                        <p className="text-muted mb-0">Loading skills...</p>
                    ) : skills.length === 0 ? (
                        <p className="text-muted mb-0">
                            Your acquired skills will appear here.
                        </p>
                    ) : (
                        <div className="d-flex flex-wrap gap-2">
                            {skills.map((skill) => (
                                <span
                                    key={skill._id}
                                    className="badge bg-light text-dark border d-inline-flex align-items-center gap-2 px-3 py-2 fs-6 fw-normal"
                                >
                                    {skill.name}
                                    <button
                                        type="button"
                                        className="btn btn-sm p-0 text-danger border-0 bg-transparent"
                                        title="Delete skill"
                                        onClick={() => handleDeleteSkill(skill._id)}
                                    >
                                        <MdDelete size={16} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div>
                <h5 className="fw-semibold mb-3">My Projects</h5>

                <div className="border rounded-3 p-3">
                    {loading ? (
                        <p className="text-muted mb-0">Loading projects...</p>
                    ) : projects.length === 0 ? (
                        <p className="text-muted mb-0">
                            Your completed projects will appear here.
                        </p>
                    ) : (
                        <div className="d-flex flex-column gap-3">
                            {projects.map((project) => (
                                <div
                                    key={project._id}
                                    className="border rounded-3 p-3 d-flex justify-content-between align-items-start gap-3"
                                >
                                    <div>
                                        <h6 className="fw-bold mb-1">{project.title}</h6>
                                        <p className="mb-2 text-secondary">{project.description}</p>
                                        {project.technologies?.length > 0 && (
                                            <div className="d-flex flex-wrap gap-1 mb-2">
                                                {project.technologies.map((tech, idx) => (
                                                    <span
                                                        key={`${project._id}-tech-${idx}`}
                                                        className="badge bg-secondary-subtle text-dark"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        {project.projectLink && (
                                            <a
                                                href={project.projectLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="small text-decoration-none"
                                            >
                                                View Project →
                                            </a>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-outline-danger btn-sm"
                                        title="Delete project"
                                        onClick={() => handleDeleteProject(project._id)}
                                    >
                                        <MdDelete size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Skills;