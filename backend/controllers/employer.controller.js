import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import Job from "../models/job.model.js";
import Application from "../models/application.model.js";

export const createUser = async (req, res) => {
  try {
    const { fullname, email, phone, location, password } = req.body;
    if (!fullname || !email || !phone || !location || !password) {
      return res.status(400).json({
        success: false,
        message: "All Fields are required!",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with email already exists",
      });
    }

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

    const hashedPassword = await bcrypt.hash(password, 12);

    const newEmployer = new User({
      fullname,
      email: normalizedEmail,
      phone,
      location,
      password: hashedPassword,
      role: "employer",
    });

    await newEmployer.save();

    return res.status(201).json({
      success: true,
      message: `Company with name ${fullname} created`,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong again",
    });
  }
};

export const createJob = async (req, res) => {
  const { user } = req;

  try {
    const {
      jobTitle,
      location,
      employmentType,
      jobDescription,
      jobRequirements,
      experience,
      deadline,
    } = req.body;

    if (
      !jobTitle ||
      !location ||
      !employmentType ||
      !jobDescription ||
      !jobRequirements ||
      !experience ||
      !deadline
    ) {
      return res.status(400).json({
        success: false,
        message: "All Job details needed",
      });
    }

    const newJob = new Job({
      jobTitle,
      location,
      employmentType,
      jobDescription,
      jobRequirements,
      experience,
      deadline,
      companyName: user.fullname,
      employer: user._id,
      paymentStatus: "unpaid",
      isPublished: false,
    });

    await newJob.save();

    return res.status(201).json({
      success: true,
      message: "Job created, but not published yet",
      job: newJob,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const employerJobs = async (req, res) => {
  try {
    const { user } = req;
    const jobs = await Job.find({ employer: user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const dashboardData = async (req, res) => {
  const { user } = req;

  try {
    const employerId = user._id;
    const jobData = await Job.countDocuments({ employer: employerId });

    return res.status(200).json({
      success: true,
      allJobs: {
        jobData,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const updateJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const {
      jobTitle,
      location,
      employmentType,
      jobDescription,
      jobRequirements,
      experience,
      deadline,
    } = req.body;

    if (!jobTitle || !location || !jobDescription || !jobRequirements) {
      return res.status(400).json({
        success: false,
        message: "All job fields are required",
      });
    }

    const fieldsToUpdate = {
      jobTitle,
      location,
      jobDescription,
      jobRequirements,
    };

    if (employmentType !== undefined) fieldsToUpdate.employmentType = employmentType;
    if (experience !== undefined) fieldsToUpdate.experience = experience;
    if (deadline !== undefined) fieldsToUpdate.deadline = deadline;

    const updatedJob = await Job.findOneAndUpdate(
      { _id: jobId, employer: req.user._id },
      { $set: fieldsToUpdate },
      { new: true, runValidators: true }
    );

    if (!updatedJob) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to update it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;

    const deletedJob = await Job.findOneAndDelete({
      _id: jobId,
      employer: req.user._id,
    });

    if (!deletedJob) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to delete it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getEmployerApplicants = async (req, res) => {
  try {
    const applications = await Application.find({ employer: req.user._id })
      .populate("job", "jobTitle location employmentType deadline")
      .populate(
        "applicant",
        "fullname email phone location avatar skills projects"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch applicants",
    });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;
    const allowedStatuses = ["pending", "reviewed", "shortlisted", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const updated = await Application.findOneAndUpdate(
      { _id: applicationId, employer: req.user._id },
      { $set: { status } },
      { new: true, runValidators: true }
    )
      .populate("job", "jobTitle location employmentType")
      .populate(
        "applicant",
        "fullname email phone location avatar skills projects"
      );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Application not found or not authorized",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated",
      application: updated,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to update application status",
    });
  }
};