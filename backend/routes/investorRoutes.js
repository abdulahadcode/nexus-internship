import express from "express";
import { getPortfolio } from "../controllers/investorController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
const router = express.Router();

router.get(
  "/portfolio",
  authMiddleware,
  authorize("investor"),
  getPortfolio
);

export default router;