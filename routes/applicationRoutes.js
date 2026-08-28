const express = require("express");
const router = express.Router();
const {
  applyToJob,
  getMyApplications,
  getApplicationsForMyJob,
  updateApplicationStatus,
} = require("../controllers/applicationController");
const protect = require("../middleware/auth");
const authorize = require("../middleware/role");

router.post("/jobs/:jobId/apply", protect, authorize("jobseeker"), applyToJob);
router.get("/mine", protect, authorize("jobseeker"), getMyApplications);
router.get("/jobs/:jobId", protect, authorize("employer"), getApplicationsForMyJob);
router.put("/:id/status", protect, authorize("employer"), updateApplicationStatus);

module.exports = router;
