import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  createStartup,
  getStartups,
  searchStartups,
  investStartup,
  getInvestmentHistory,
  getCapTable,
  withdrawInvestment
} from "../controllers/startupController.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("entrepreneur"),
  createStartup
);
router.post(
  "/:id/invest",
  authMiddleware,
  roleMiddleware("investor"),
  investStartup
);
router.delete(
  "/:id/withdraw",
  authMiddleware,
  withdrawInvestment
);

router.get("/", authMiddleware, getStartups);
router.get("/search", authMiddleware, searchStartups);
router.get("/investment-history", authMiddleware, getInvestmentHistory);
router.get("/:id/captable", authMiddleware, getCapTable);

export default router;