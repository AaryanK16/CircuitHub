const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// Get logged-in user's profile
router.get("/", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select(
            "fullName email collegeId phone branch year isVerified role"
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.status(200).json({
            user: user
        });

    } catch (error) {
        console.error("Profile fetch error:", error.message);

        res.status(500).json({
            message: "Unable to fetch profile."
        });
    }
});

module.exports = router;