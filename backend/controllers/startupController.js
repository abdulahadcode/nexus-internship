import Startup from "../models/Startup.js";

export const createStartup = async (req, res) => {
  try {
    const { title, description, fundingGoal, equity } = req.body;

    const startup = await Startup.create({
      title,
      description,
      fundingGoal,
      equity,
      createdBy: req.user.id
    });

    res.status(201).json(startup);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


export const getStartups = async (req, res) => {
  try {
    const startups = await Startup.find()
      .populate("createdBy", "name email");

    const formatted = startups.map(startup => ({
      ...startup._doc,
      fundingPercentage: Math.min(
        Math.round(
          (startup.currentFunding / startup.fundingGoal) * 100
        ),
        100
      )
    }));

    res.json(formatted);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
export const investStartup = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        message: "Valid investment amount required"
      });
    }



    const startup = await Startup.findById(req.params.id);

    if (!startup) {
      return res.status(404).json({ message: "Startup not found" });
    }

    if (startup.status !== "open") {
      return res.status(400).json({
        message: "Startup not open for investment"
      });
    }
    if (startup.status === "funded") {
      const formatted = {
        ...startup._doc,
        fundingPercentage: Math.min(
          Math.round(
            (startup.currentFunding / startup.fundingGoal) * 100
          ),
          100
        )
      };

      return res.status(400).json(formatted);
    }

    const remaining = startup.fundingGoal - startup.currentFunding;

    if (amount > remaining) {
      return res.status(400).json({
        message: `Only ${remaining} left to invest`
      });
    }

    const MIN_INVESTMENT = 1000;

    if (amount < MIN_INVESTMENT) {
      return res.status(400).json({
        message: `Minimum investment is ${MIN_INVESTMENT}`
      });
    }

    let totalAmount = amount;

    // collect existing investments from same user
    startup.investors = startup.investors.filter(inv => {
      if (inv.user.toString() === req.user.id) {
        totalAmount += inv.amount;
        return false; // remove duplicate
      }
      return true;
    });

    // push merged record
    startup.investors.push({
      user: req.user.id,
      amount: totalAmount
    });

    startup.currentFunding += amount;

    if (startup.currentFunding >= startup.fundingGoal) {
      startup.currentFunding = startup.fundingGoal;
      startup.status = "funded";
    }

    await startup.save();

    const updatedStartup = await Startup.findById(req.params.id)
      .populate("createdBy", "name email");

    const formatted = {
      ...updatedStartup._doc,
      fundingPercentage: Math.min(
        Math.round(
          (updatedStartup.currentFunding / updatedStartup.fundingGoal) * 100
        ),
        100
      )
    };

    res.json(formatted);



  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getFounderDashboard = async (req, res) => {
  try {
    const startups = await Startup.find({
      createdBy: req.user.id
    }).populate("investors.user", "name email");

    const dashboard = startups.map(startup => ({
      id: startup._id,
      title: startup.title,
      fundingGoal: startup.fundingGoal,
      currentFunding: startup.currentFunding,
      status: startup.status,
      investors: startup.investors,
      fundingPercentage: Math.min(
        Math.round(
          (startup.currentFunding / startup.fundingGoal) * 100
        ),
        100
      )
    }));

    res.json(dashboard);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const searchStartups = async (req, res) => {
  try {
    const { status, minGoal, maxGoal, search } = req.query;

    let query = {};

    if (status) query.status = status;

    if (minGoal || maxGoal) {
      query.fundingGoal = {};
      if (minGoal) query.fundingGoal.$gte = minGoal;
      if (maxGoal) query.fundingGoal.$lte = maxGoal;
    }

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const startups = await Startup.find(query);

    res.json(startups);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getInvestmentHistory = async (req, res) => {
  try {
    const startups = await Startup.find({
      "investors.user": req.user.id
    });

    const history = [];

    startups.forEach(startup => {
      startup.investors.forEach(inv => {
        if (inv.user.toString() === req.user.id) {
          history.push({
            startup: startup.title,
            amount: inv.amount,
            date: startup.updatedAt
          });
        }
      });
    });

    res.json(history);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getCapTable = async (req, res) => {
  try {
    const startup = await Startup.findById(req.params.id)
      .populate("investors.user", "name email");

    const capTable = startup.investors.map(inv => ({
      investor: inv.user.name,
      amount: inv.amount,
      equity:
        ((inv.amount / startup.fundingGoal) *
          startup.equity).toFixed(2)
    }));

    res.json({
      startup: startup.title,
      capTable
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const withdrawInvestment = async (req, res) => {
  try {
    const startup = await Startup.findById(req.params.id);

    if (startup.status === "funded") {
      return res.status(400).json({
        message: "Cannot withdraw after funding complete"
      });
    }

    const investor = startup.investors.find(
      inv => inv.user.toString() === req.user.id
    );

    if (!investor) {
      return res.status(404).json({
        message: "No investment found"
      });
    }

    startup.currentFunding -= investor.amount;

    startup.investors = startup.investors.filter(
      inv => inv.user.toString() !== req.user.id
    );

    await startup.save();

    res.json({ message: "Investment withdrawn" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};