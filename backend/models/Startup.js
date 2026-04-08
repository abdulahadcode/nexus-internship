import mongoose from "mongoose";

const startupSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    fundingGoal: {
      type: Number,
      required: true
    },
    equity: {
      type: Number,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // New fields
    currentFunding: {
      type: Number,
      default: 0 // starts at zero until investors contribute
    },
    investors: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User" // links each investor to a User document
        },
        amount: {
          type: Number,
          required: true // how much this investor contributed
        }
      }
    ],
    status: {
      type: String,
      enum: ["draft", "open", "funded", "closed"],
      default: "draft"
    },
  },
  { timestamps: true }
);

export default mongoose.model("Startup", startupSchema);
