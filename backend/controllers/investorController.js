import Startup from "../models/Startup.js";

export const getPortfolio = async (req, res) => {
  try {
    const startups = await Startup.find({
      "investors.user": req.user.id
    }).populate("createdBy", "name email");

    const portfolio = startups.map(startup => {
      const investment = startup.investors.find(
        inv => inv.user.toString() === req.user.id
      );

      const equityOwned =
        (investment.amount / startup.fundingGoal) *
        startup.equity;

      return {
        startupId: startup._id,
        title: startup.title,
        investedAmount: investment.amount,
        equityOwned: Number(equityOwned.toFixed(2)),
        status: startup.status,
        fundingPercentage: Math.min(
          Math.round(
            (startup.currentFunding / startup.fundingGoal) * 100
          ),
          100
        )
      };
    });

    res.json(portfolio);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};