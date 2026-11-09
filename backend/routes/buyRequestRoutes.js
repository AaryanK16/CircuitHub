
const express = require("express");
const BuyRequest = require("../models/BuyRequest");
const Product = require("../models/Product");
const User = require("../models/User");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// HELPER: CREATE NOTIFICATION
async function createNotification(data) {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification creation error:", error.message);
    }
}

// CREATE BUY REQUEST
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { productId, message } = req.body;

        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required."
            });
        }

        const product = await Product.findById(productId);

        if (!product || product.status !== "published") {
            return res.status(404).json({
                message: "Product not found or no longer available."
            });
        }

        const buyer = await User.findById(req.userId);

        if (!buyer) {
            return res.status(404).json({
                message: "Buyer not found."
            });
        }

        if (product.sellerId.toString() === buyer._id.toString()) {
            return res.status(400).json({
                message: "You cannot request your own product."
            });
        }

        const buyRequest = new BuyRequest({
            productId: product._id,
            productName: product.name,
            buyerId: buyer._id,
            buyerName: buyer.fullName,
            buyerEmail: buyer.email,
            sellerName: product.seller,
            sellerId: product.sellerId,
            message: message ? message.trim() : "",
            status: "pending"
        });

        await buyRequest.save();

        await createNotification({
            userId: product.sellerId,
            title: "New buy request",
            message: buyer.fullName + " has requested to buy " + product.name + ".",
            type: "buy_request",
            relatedRequestId: buyRequest._id
        });

        return res.status(201).json({
            message: "Buy request sent successfully!",
            request: buyRequest
        });

    } catch (error) {
        console.error("Buy request creation error:", error.message);

        return res.status(500).json({
            message: "Unable to send buy request."
        });
    }
});

// GET REQUESTS OF CURRENT BUYER
router.get("/my-requests", authMiddleware, async (req, res) => {
    try {
        const requests = await BuyRequest.find({
            buyerId: req.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({ requests });

    } catch (error) {
        console.error("Buyer requests fetch error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch your requests."
        });
    }
});

// GET ONLY PENDING REQUEST COUNT FOR SELLER
router.get("/seller-requests/count", authMiddleware, async (req, res) => {
    try {
        const pendingCount = await BuyRequest.countDocuments({
            sellerId: req.userId,
            status: "pending"
        });

        return res.status(200).json({ pendingCount });

    } catch (error) {
        console.error("Pending request count error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch pending request count."
        });
    }
});

// GET REQUESTS FOR CURRENT SELLER
router.get("/seller-requests", authMiddleware, async (req, res) => {
    try {
        const requests = await BuyRequest.find({
    sellerId: req.userId
})
    .select("-buyerEmail")
    .sort({ createdAt: -1 });

        return res.status(200).json({ requests });

    } catch (error) {
        console.error("Seller requests fetch error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch seller requests."
        });
    }
});

// SELLER ACCEPTS OR REJECTS A REQUEST
router.patch("/:requestId/status", authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;

        if (status !== "accepted" && status !== "rejected") {
            return res.status(400).json({
                message: "Invalid request status."
            });
        }

        const request = await BuyRequest.findById(req.params.requestId);

        if (!request) {
            return res.status(404).json({
                message: "Buy request not found."
            });
        }

        if (request.sellerId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                message: "You are not authorized to update this request."
            });
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                message: "This request has already been processed."
            });
        }

        const product = await Product.findById(request.productId);

        if (!product || product.status !== "published") {
            return res.status(400).json({
                message: "This product is no longer available."
            });
        }

        if (status === "accepted") {
            product.status = "in_process";
            await product.save();

            request.status = "accepted";
            await request.save();

            await createNotification({
                userId: request.buyerId,
                title: "Buy request accepted",
                message: "Your request for " + request.productName + " has been accepted.",
                type: "request_accepted",
                relatedRequestId: request._id
            });

            const otherRequests = await BuyRequest.find({
                _id: { $ne: request._id },
                productId: product._id,
                status: "pending"
            });

            for (const otherRequest of otherRequests) {
                otherRequest.status = "rejected";
                await otherRequest.save();

                await createNotification({
                    userId: otherRequest.buyerId,
                    title: "Buy request not accepted",
                    message: "Your request for " + otherRequest.productName +
                        " was rejected because another buyer's request was accepted.",
                    type: "request_rejected",
                    relatedRequestId: otherRequest._id
                });
            }

        } else {
            request.status = "rejected";
            await request.save();

            await createNotification({
                userId: request.buyerId,
                title: "Buy request rejected",
                message: "Your request for " + request.productName + " has been rejected.",
                type: "request_rejected",
                relatedRequestId: request._id
            });
        }

        return res.status(200).json({
            message: status === "accepted"
                ? "Request accepted. Product is now in process."
                : "Buy request rejected successfully!",
            request
        });

    } catch (error) {
        console.error("Buy request status update error:", error.message);

        return res.status(500).json({
            message: "Unable to update buy request."
        });
    }
});

 // GET CONTACT DETAILS FOR AN ACCEPTED OR COMPLETED REQUEST
router.get("/:requestId/contact-details", authMiddleware, async (req, res) => {
    try {
        const request = await BuyRequest.findById(req.params.requestId);

        if (!request) {
            return res.status(404).json({
                message: "Buy request not found."
            });
        }

        // Only accepted or completed requests may reveal contact details.
        if (!["accepted", "completed"].includes(request.status)) {
            return res.status(403).json({
                message: "Contact details are available only after a request is accepted."
            });
        }

        const userId = req.userId.toString();
        const buyerId = request.buyerId.toString();
        const sellerId = request.sellerId.toString();

        // Only the buyer or seller involved in this request may access contacts.
        if (userId !== buyerId && userId !== sellerId) {
            return res.status(403).json({
                message: "You are not authorized to view these contact details."
            });
        }

        // Return the other participant's details, never the logged-in user's.
        const otherUserId = userId === buyerId ? sellerId : buyerId;
        const otherUser = await User.findById(otherUserId)
            .select("fullName email phone collegeId branch");

        if (!otherUser) {
            return res.status(404).json({
                message: "Contact information is unavailable."
            });
        }

        return res.status(200).json({
            contact: {
                fullName: otherUser.fullName,
                email: otherUser.email,
                phone: otherUser.phone,
                collegeId: otherUser.collegeId,
                branch: otherUser.branch
            }
        });
    } catch (error) {
        console.error("Contact details fetch error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch contact details."
        });
    }
});

// BUYER CONFIRMS RECEIPT
router.patch("/:requestId/confirm-received", authMiddleware, async (req, res) => {
    try {
        const request = await BuyRequest.findById(req.params.requestId);

        if (!request) {
            return res.status(404).json({
                message: "Buy request not found."
            });
        }

        if (request.buyerId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                message: "Only the buyer can confirm receipt."
            });
        }

        if (request.status !== "accepted") {
            return res.status(400).json({
                message: "Only accepted requests can be marked as received."
            });
        }

        const product = await Product.findById(request.productId);

        if (!product || product.status !== "in_process") {
            return res.status(400).json({
                message: "This product is not currently in process."
            });
        }

        product.status = "sold";
        await product.save();

        request.status = "completed";
        await request.save();

        await createNotification({
            userId: request.sellerId,
            title: "Transaction completed",
            message: request.buyerName + " confirmed receiving " + request.productName + ".",
            type: "request_completed",
            relatedRequestId: request._id
        });

        return res.status(200).json({
            message: "Receipt confirmed. Transaction completed!",
            request
        });

    } catch (error) {
        console.error("Receipt confirmation error:", error.message);

        return res.status(500).json({
            message: "Unable to confirm receipt."
        });
    }
});

module.exports = router;
