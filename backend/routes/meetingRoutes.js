import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  scheduleMeeting,
  updateMeetingStatus,
  getMyMeetings
} from "../controllers/meetingController.js";

const router = express.Router();

router.post("/schedule", authMiddleware, scheduleMeeting);
router.put("/:id", authMiddleware, updateMeetingStatus);
router.get("/", authMiddleware, getMyMeetings);

export default router;