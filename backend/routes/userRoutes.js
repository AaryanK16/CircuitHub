const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const router = express.Router();

router.post("/register", async (req, res) => {
    try {
        const {
            fullName,
            email,
            collegeId,
            phone,
            branch,
            year,
            password
        } = req.body;

        if (
            !fullName ||
            !email ||
            !collegeId ||
            !phone ||
            !branch ||
            !year ||
            !password
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { collegeId: collegeId.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "A user with this email or College ID already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            collegeId: collegeId.trim(),
            phone: phone.trim(),
            branch: branch.trim(),
            year: year.trim(),
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({
            message: "User registered successfully!",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                collegeId: user.collegeId,
                branch: user.branch,
                year: user.year,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "User registration failed."
        });
    }
});

module.exports = router;