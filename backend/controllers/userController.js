export const getProfile = async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user.id,
        role: req.user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};