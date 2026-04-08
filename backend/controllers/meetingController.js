import Meeting from "../models/Meeting.js";

export const scheduleMeeting = async (req, res) => {
  try {
    const { entrepreneurId, startupId, date } = req.body;

    const conflict = await Meeting.findOne({
      entrepreneur: entrepreneurId,
      date
    });

    if (conflict) {
      return res.status(400).json({
        message: "Time slot already booked"
      });
    }

    const meeting = await Meeting.create({
      investor: req.user.id,
      entrepreneur: entrepreneurId,
      startup: startupId,
      date
    });

    res.status(201).json(meeting);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
export const updateMeetingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const meeting = await Meeting.findById(req.params.id);

    meeting.status = status;

    await meeting.save();

    res.json(meeting);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
export const getMyMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [
        { investor: req.user.id },
        { entrepreneur: req.user.id }
      ]
    })
      .populate("investor", "name email")
      .populate("entrepreneur", "name email")
      .populate("startup", "title");

    res.json(meetings);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};