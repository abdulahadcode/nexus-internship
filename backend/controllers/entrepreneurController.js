import Startup from "../models/Startup.js";
export const publishStartup = async (req, res) => {
  try {
    const startup = await Startup.findById(req.params.id);

    if (!startup) {
      return res.status(404).json({
        message: "Startup not found"
      });
    }

    if (startup.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    startup.status = "open";

    await startup.save();

    res.json({ message: "Startup published" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
export const closeStartup = async (req, res) => {
  try {
    const startup = await Startup.findById(req.params.id);

    if (!startup) {
      return res.status(404).json({
        message: "Startup not found"
      });
    }

    if (startup.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    startup.status = "closed";

    await startup.save();

    res.json({ message: "Funding closed" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};  