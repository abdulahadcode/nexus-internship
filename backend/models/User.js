import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["investor", "entrepreneur"],
        default: "entrepreneur"
    },
    bio: String,
    startupInfo: String,
    investmentHistory: String,
    preferences: String
},{
    timestamps: true
});

export default mongoose.model("User", userSchema);