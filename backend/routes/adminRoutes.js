const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// Get all users waiting for verification
router.get("/pending-users", authMiddleware, async (req, res) => {
    try {
        const admin = await User.findById(req.userId);

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required."
            });
        }

        const users = await User.find(
            { isVerified: false },
            { password: 0 }
        );

        res.json({
            users: users
        });

    } catch (error) {
        console.error("Admin pending users error:", error.message);

        res.status(500).json({
            message: "Unable to fetch pending users."
        });
    }
});


// Verify a specific user
router.patch("/verify-user/:userId", authMiddleware, async (req, res) => {
    try {
        const admin = await User.findById(req.userId);

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required."
            });
        }

        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        user.isVerified = true;

        await user.save();

        res.json({
            message: "User verified successfully!"
        });

    } catch (error) {
        console.error("Admin verification error:", error.message);

        res.status(500).json({
            message: "Unable to verify user."
        });
    }
});


module.exports = router;