const express = require("express");
const router = express.Router();
const { createJob, getAllJobs, getJobById, getMyJobs, updateJob, deleteJob } = require("../controllers/jobController");
const protect = require("../middleware/auth");
const authorize = require("../middleware/role");

router.get("/", getAllJobs);
router.get("/mine", protect, authorize("employer"), getMyJobs);
router.get("/:id", getJobById);
router.post("/", protect, authorize("employer"), createJob);
router.put("/:id", protect, authorize("employer"), updateJob);
router.delete("/:id", protect, authorize("employer"), deleteJob);

module.exports = router;
