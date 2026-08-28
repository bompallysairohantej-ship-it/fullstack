const Application = require("../models/Application");
const Job = require("../models/Job");

const applyToJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }

    if (job.status !== "open") {
      return res.status(400).json({ success: false, message: "This job is no longer accepting applications." });
    }

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      coverLetter: req.body.coverLetter || "",
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    // Unique index on (job, applicant) turns a duplicate application into a friendly error instead of a raw DB error.
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "You have already applied to this job." });
    }
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id }).populate(
      "job",
      "title companyName location status"
    );
    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    next(error);
  }
};

const getApplicationsForMyJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only view applications for your own jobs." });
    }

    const applications = await Application.find({ job: job._id }).populate(
      "applicant",
      "name email skills experience education"
    );

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["pending", "reviewed", "accepted", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const application = await Application.findById(req.params.id).populate("job");
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only manage applications for your own jobs." });
    }

    application.status = status;
    await application.save();

    res.status(200).json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

module.exports = { applyToJob, getMyApplications, getApplicationsForMyJob, updateApplicationStatus };
