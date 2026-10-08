const express = require("express");
const BuyRequest = require("../models/BuyRequest");
const Product = require("../models/product");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// CREATE BUY REQUEST
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            productId,
            message
        } = req.body;

        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required."
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product || product.status !== "published") {
            return res.status(404).json({
                message: "Product not found or no longer available."
            });
        }

        // Find buyer
        const buyer = await User.findById(req.userId);

        if (!buyer) {
            return res.status(404).json({
                message: "Buyer not found."
            });
        }

        // Create request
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

        res.status(201).json({
            message: "Buy request sent successfully!",
            request: buyRequest
        });

    } catch (error) {

        console.error(
            "Buy request creation error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to send buy request."
        });
    }
});


// GET BUY REQUESTS OF CURRENT BUYER
router.get("/my-requests", authMiddleware, async (req, res) => {
    try {

        const requests = await BuyRequest.find({
            buyerId: req.userId
        }).sort({
            createdAt: -1
        });

        res.status(200).json({
            requests: requests
        });

    } catch (error) {

        console.error(
            "Buyer requests fetch error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to fetch your requests."
        });
    }
});
// GET BUY REQUESTS FOR CURRENT SELLER
router.get("/seller-requests", authMiddleware, async (req, res) => {
    try {
        const requests = await BuyRequest.find({
            sellerId: req.userId
        }).sort({
            createdAt: -1
        });

        res.status(200).json({
            requests: requests
        });

    } catch (error) {
        console.error(
            "Seller requests fetch error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to fetch seller requests."
        });
    }
});
// UPDATE BUY REQUEST STATUS
router.patch("/:requestId/status", authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;

        // Only these two actions are allowed for sellers
        if (status !== "accepted" && status !== "rejected") {
            return res.status(400).json({
                message: "Invalid request status."
            });
        }

        // Find request
        const request = await BuyRequest.findById(
            req.params.requestId
        );

        if (!request) {
            return res.status(404).json({
                message: "Buy request not found."
            });
        }

        // Make sure the logged-in seller owns this request
        if (
            request.sellerId.toString() !==
            req.userId.toString()
        ) {
            return res.status(403).json({
                message: "You are not authorized to update this request."
            });
        }

        // Only pending requests can be changed
        if (request.status !== "pending") {
            return res.status(400).json({
                message: "This request has already been processed."
            });
        }

        // Update status
        request.status = status;

        await request.save();

        res.status(200).json({
            message:
                status === "accepted"
                    ? "Buy request accepted successfully!"
                    : "Buy request rejected successfully!",
            request: request
        });

    } catch (error) {

        console.error(
            "Buy request status update error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to update buy request."
        });
    }
});
module.exports = router;