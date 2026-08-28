const Job = require("../models/Job");

const createJob = async (req, res, next) => {
  try {
    const job = await Job.create({ ...req.body, employer: req.user._id });
    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

const getAllJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ status: "open" }).populate("employer", "name email");
    res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate("employer", "name email");
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }
    res.status(200).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ employer: req.user._id });
    res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only update your own job postings." });
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, job: updatedJob });
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only delete your own job postings." });
    }

    await job.deleteOne();
    res.status(200).json({ success: true, message: "Job deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { createJob, getAllJobs, getJobById, getMyJobs, updateJob, deleteJob };
