
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            enum: [
                "buy_request",
                "request_accepted",
                "request_rejected",
                "request_completed"
            ],
            required: true
        },
        relatedRequestId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "BuyRequest",
            default: null
        },
        isRead: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports =
    mongoose.models.Notification ||
    mongoose.model("Notification", notificationSchema);