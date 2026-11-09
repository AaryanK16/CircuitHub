
const express = require("express");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// GET ONLY UNREAD NOTIFICATION COUNT
router.get("/unread-count", authMiddleware, async (req, res) => {
    try {
        const unreadCount = await Notification.countDocuments({
            userId: req.userId,
            isRead: false
        });

        return res.status(200).json({ unreadCount });

    } catch (error) {
        console.error("Unread count error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch unread count."
        });
    }
});


// GET NOTIFICATIONS FOR THE LOGGED-IN USER
router.get("/", authMiddleware, async (req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            userId: req.userId,
            isRead: false
        });

        return res.status(200).json({
            notifications,
            unreadCount
        });

    } catch (error) {
        console.error("Notification fetch error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch notifications."
        });
    }
});

// MARK ONE NOTIFICATION AS READ
router.patch("/:notificationId/read", authMiddleware, async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.notificationId,
                userId: req.userId
            },
            {
                $set: { isRead: true }
            },
            {
                returnDocument: "after"
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            message: "Notification marked as read.",
            notification
        });

    } catch (error) {
        console.error("Mark notification read error:", error.message);

        return res.status(500).json({
            message: "Unable to update notification."
        });
    }
});

// MARK ALL NOTIFICATIONS AS READ
router.patch("/mark-all-read", authMiddleware, async (req, res) => {
    try {
        await Notification.updateMany(
            {
                userId: req.userId,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        return res.status(200).json({
            message: "All notifications marked as read."
        });

    } catch (error) {
        console.error("Mark all notifications read error:", error.message);

        return res.status(500).json({
            message: "Unable to update notifications."
        });
    }
});

module.exports = router;

