import Job from "../models/job.model.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

const getAuthUserId = (req) => req.user?._id || req.user?.id;

export const createJobSeeker = async (req, res) => {
  try {
    const { fullname, email, phone, password } = req.body;
    //validation
    if (!fullname || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "All Fields are required!",
      });
    }
    const normalizedEmail = email.toLowerCase().trim();
    //search for an existing user
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with email already exists",
      });
    }

    //search for an existing phone number
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "Phone number taken",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password has to be atleast 8 characters",
      });
    }
    //hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    //save the user
    const newJobSeeker = new User({
      fullname,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: "jobseeker",
    });

    await newJobSeeker.save();

    return res.status(201).json({
      success: true,
      message: `User with name ${fullname} created`,
    });
  } catch (error) {
    //console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong again",
    });
  }
};

//all jobs
export const fetchAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find();

    if (!jobs) {
      return res.status(404).json({
        success: false,
        message: "No jobs found",
      });
    }

    return res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    //console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// GET /api/v1/jobseeker/portfolio
export const getPortfolio = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    const user = await User.findById(userId).select("skills projects fullname");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      skills: user.skills,
      projects: user.projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch portfolio",
    });
  }
};

// POST /api/v1/jobseeker/skills
export const addSkill = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Skill name is required",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $push: { skills: { name } } },
      { new: true, runValidators: true }
    ).select("skills");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Skill added",
      skills: updatedUser.skills,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add skill",
    });
  }
};

// DELETE /api/v1/jobseeker/skills/:skillId
export const deleteSkill = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    const { skillId } = req.params;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $pull: { skills: { _id: skillId } } },
      { new: true }
    ).select("skills");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill removed",
      skills: updatedUser.skills,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove skill",
    });
  }
};

// POST /api/v1/jobseeker/projects
export const addProject = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    const title = req.body.title?.trim();
    const description = req.body.description?.trim();
    const projectLink = req.body.projectLink?.trim() || "";

    const rawTech = req.body.technologies;
    const technologies = Array.isArray(rawTech)
      ? rawTech.map((t) => String(t).trim()).filter(Boolean)
      : String(rawTech || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Project title and description are required",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          projects: { title, description, technologies, projectLink },
        },
      },
      { new: true, runValidators: true }
    ).select("projects");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Project added",
      projects: updatedUser.projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add project",
    });
  }
};

// DELETE /api/v1/jobseeker/projects/:projectId
export const deleteProject = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    const { projectId } = req.params;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $pull: { projects: { _id: projectId } } },
      { new: true }
    ).select("projects");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project removed",
      projects: updatedUser.projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove project",
    });
  }
};