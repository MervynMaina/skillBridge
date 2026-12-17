import { useEffect, useState } from "react";
import axios from "axios";
import { MdCode, MdSchool, MdDelete, MdEdit, MdCheck, MdClose } from "react-icons/md";

const API_BASE =
    window.location.hostname === "localhost"
        ? "http://localhost:5001/api/v1"
        : "https://skillbridge-1-puf1.onrender.com/api/v1";

const Skills = () => {
    const [skills, setSkills] = useState([]);
    const [projects, setProjects] = useState([]);
    const [skillName, setSkillName] = useState("");

    // Inline skill edit state
    const [editingSkillId, setEditingSkillId] = useState(null);
    const [editingSkillName, setEditingSkillName] = useState("");
    const [savingSkillEdit, setSavingSkillEdit] = useState(false);

    const [projectForm, setProjectForm] = useState({
        title: "",
        description: "",
        technologies: "",
        projectLink: "",
    });

    // Inline project edit state
    const [editingProjectId, setEditingProjectId] = useState(null);
    const [editingProjectForm, setEditingProjectForm] = useState({
        title: "",
        description: "",
        technologies: "",
        projectLink: "",
    });
    const [savingProjectEdit, setSavingProjectEdit] = useState(false);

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

    const startEditingSkill = (skill) => {
        setEditingSkillId(skill._id);
        setEditingSkillName(skill.name);
        setStatusMessage(null);
    };

    const cancelEditingSkill = () => {
        setEditingSkillId(null);
        setEditingSkillName("");
    };

    const handleUpdateSkill = async (skillId) => {
        if (!editingSkillName.trim()) return;

        try {
            setSavingSkillEdit(true);
            setStatusMessage(null);
            const { data } = await axios.put(
                `${API_BASE}/jobseeker/skills/${skillId}`,
                { name: editingSkillName },
                { withCredentials: true }
            );
            if (data.success) {
                setSkills(data.skills || []);
                setEditingSkillId(null);
                setEditingSkillName("");
                setStatusMessage({ type: "success", text: "Skill updated!" });
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Failed to update skill.",
            });
        } finally {
            setSavingSkillEdit(false);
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
                if (editingSkillId === skillId) {
                    cancelEditingSkill();
                }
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

    const startEditingProject = (project) => {
        setEditingProjectId(project._id);
        setEditingProjectForm({
            title: project.title || "",
            description: project.description || "",
            technologies: Array.isArray(project.technologies)
                ? project.technologies.join(", ")
                : project.technologies || "",
            projectLink: project.projectLink || "",
        });
        setStatusMessage(null);
    };

    const cancelEditingProject = () => {
        setEditingProjectId(null);
        setEditingProjectForm({
            title: "",
            description: "",
            technologies: "",
            projectLink: "",
        });
    };

    const handleEditingProjectChange = (e) => {
        const { name, value } = e.target;
        setEditingProjectForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleUpdateProject = async (e, projectId) => {
        e.preventDefault();
        if (!editingProjectForm.title.trim() || !editingProjectForm.description.trim()) {
            return;
        }

        try {
            setSavingProjectEdit(true);
            setStatusMessage(null);
            const { data } = await axios.put(
                `${API_BASE}/jobseeker/projects/${projectId}`,
                editingProjectForm,
                { withCredentials: true }
            );
            if (data.success) {
                setProjects(data.projects || []);
                cancelEditingProject();
                setStatusMessage({ type: "success", text: "Project updated!" });
            }
        } catch (err) {
            setStatusMessage({
                type: "danger",
                text: err.response?.data?.message || "Failed to update project.",
            });
        } finally {
            setSavingProjectEdit(false);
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
                if (editingProjectId === projectId) {
                    cancelEditingProject();
                }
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
                            {skills.map((skill) =>
                                editingSkillId === skill._id ? (
                                    <div
                                        key={skill._id}
                                        className="d-inline-flex align-items-center gap-1 border rounded-3 px-2 py-1 bg-light"
                                    >
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            style={{ width: "160px" }}
                                            value={editingSkillName}
                                            onChange={(e) => setEditingSkillName(e.target.value)}
                                            disabled={savingSkillEdit}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-success p-1"
                                            title="Save skill"
                                            disabled={savingSkillEdit}
                                            onClick={() => handleUpdateSkill(skill._id)}
                                        >
                                            <MdCheck size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary p-1"
                                            title="Cancel edit"
                                            disabled={savingSkillEdit}
                                            onClick={cancelEditingSkill}
                                        >
                                            <MdClose size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <span
                                        key={skill._id}
                                        className="badge bg-light text-dark border d-inline-flex align-items-center gap-2 px-3 py-2 fs-6 fw-normal"
                                    >
                                        {skill.name}
                                        <button
                                            type="button"
                                            className="btn btn-sm p-0 text-primary border-0 bg-transparent"
                                            title="Edit skill"
                                            onClick={() => startEditingSkill(skill)}
                                        >
                                            <MdEdit size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-sm p-0 text-danger border-0 bg-transparent"
                                            title="Delete skill"
                                            onClick={() => handleDeleteSkill(skill._id)}
                                        >
                                            <MdDelete size={16} />
                                        </button>
                                    </span>
                                )
                            )}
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
                            {projects.map((project) =>
                                editingProjectId === project._id ? (
                                    <form
                                        key={project._id}
                                        className="border rounded-3 p-3 bg-light"
                                        onSubmit={(e) => handleUpdateProject(e, project._id)}
                                    >
                                        <div className="mb-3">
                                            <label className="form-label small fw-semibold">
                                                Project Title
                                            </label>
                                            <input
                                                type="text"
                                                name="title"
                                                className="form-control"
                                                value={editingProjectForm.title}
                                                onChange={handleEditingProjectChange}
                                                required
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label small fw-semibold">
                                                Project Description
                                            </label>
                                            <textarea
                                                name="description"
                                                className="form-control"
                                                rows="3"
                                                value={editingProjectForm.description}
                                                onChange={handleEditingProjectChange}
                                                required
                                            ></textarea>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label small fw-semibold">
                                                Technologies Used
                                            </label>
                                            <input
                                                type="text"
                                                name="technologies"
                                                className="form-control"
                                                value={editingProjectForm.technologies}
                                                onChange={handleEditingProjectChange}
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label small fw-semibold">
                                                Project Link (Optional)
                                            </label>
                                            <input
                                                type="url"
                                                name="projectLink"
                                                className="form-control"
                                                value={editingProjectForm.projectLink}
                                                onChange={handleEditingProjectChange}
                                            />
                                        </div>

                                        <div className="d-flex gap-2">
                                            <button
                                                type="submit"
                                                className="btn btn-sm btn-success"
                                                disabled={savingProjectEdit}
                                            >
                                                {savingProjectEdit ? "Saving..." : "Save Changes"}
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                disabled={savingProjectEdit}
                                                onClick={cancelEditingProject}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div
                                        key={project._id}
                                        className="border rounded-3 p-3 d-flex justify-content-between align-items-start gap-3"
                                    >
                                        <div>
                                            <h6 className="fw-bold mb-1">{project.title}</h6>
                                            <p className="mb-2 text-secondary">
                                                {project.description}
                                            </p>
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

                                        <div className="d-flex gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary btn-sm"
                                                title="Edit project"
                                                onClick={() => startEditingProject(project)}
                                            >
                                                <MdEdit size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-outline-danger btn-sm"
                                                title="Delete project"
                                                onClick={() => handleDeleteProject(project._id)}
                                            >
                                                <MdDelete size={18} />
                                            </button>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Skills;