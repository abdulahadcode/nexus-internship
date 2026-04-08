import express from "express";
import { getFounderDashboard } from "../controllers/startupController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { publishStartup, closeStartup } from "../controllers/entrepreneurController.js";
const router = express.Router();

router.put(
  "/publish/:id",
  authMiddleware,
  authorize("entrepreneur"),
  publishStartup
);

router.put(
  "/close/:id",
  authMiddleware,
  authorize("entrepreneur"),
  closeStartup
);

export default router;