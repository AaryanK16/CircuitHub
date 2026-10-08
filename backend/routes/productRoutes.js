const express = require("express");
const Product = require("../models/product");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// =========================================
// GET PUBLISHED PRODUCTS
// =========================================

router.get("/", authMiddleware, async (req, res) => {
    try {

        const products = await Product.find({
            status: "published"
        }).sort({
            createdAt: -1
        });

        res.status(200).json({
            products: products
        });

    } catch (error) {

        console.error(
            "Product fetch error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to fetch products."
        });
    }
});


// =========================================
// ADMIN: ADD PRODUCT
// =========================================

router.post("/", authMiddleware, async (req, res) => {

    try {

        // Check admin
        const admin = await User.findById(req.userId);

        if (!admin || admin.role !== "admin") {

            return res.status(403).json({
                message: "Admin access required."
            });
        }


        // Get product information
        const {
            name,
            category,
            price,
            seller,
            sellerCollegeId,
            department,
            year,
            image
        } = req.body;


        // Validate required fields
        if (
            !name ||
            !category ||
            price === undefined ||
            !seller ||
            !sellerCollegeId ||
            !department ||
            !year
        ) {

            return res.status(400).json({
                message:
                    "Please fill in all required product fields."
            });
        }


        // Find seller account
        const sellerUser = await User.findOne({
            collegeId: sellerCollegeId.trim()
        });


        if (!sellerUser) {

            return res.status(404).json({
                message:
                    "Seller account not found. Please check the College ID."
            });
        }


        // Seller must be verified
        if (!sellerUser.isVerified) {

            return res.status(400).json({
                message:
                    "Seller account is not verified."
            });
        }


        // Create product
        const product = new Product({

            name: name.trim(),

            category: category.trim(),

            price: Number(price),

            seller: seller.trim(),

            sellerId: sellerUser._id,

            department: department.trim(),

            year: year.trim(),

            image:
                image && image.trim()
                    ? image.trim()
                    : "images/default-component.jpg",

            status: "published"
        });


        await product.save();


        res.status(201).json({

            message:
                "Product published successfully!",

            product: product

        });

    } catch (error) {

        console.error(
            "Product creation error:",
            error.message
        );

        res.status(500).json({
            message:
                "Unable to publish product."
        });
    }
});


// =========================================
// ADMIN: REMOVE PRODUCT
// =========================================

router.patch(
    "/remove/:productId",
    authMiddleware,
    async (req, res) => {

        try {

            // Check admin
            const admin = await User.findById(
                req.userId
            );


            if (!admin || admin.role !== "admin") {

                return res.status(403).json({
                    message:
                        "Admin access required."
                });
            }


            // Find product
            const product =
                await Product.findById(
                    req.params.productId
                );


            if (!product) {

                return res.status(404).json({
                    message:
                        "Product not found."
                });
            }


            // Mark product as removed
            product.status = "removed";

            await product.save();


            res.status(200).json({

                message:
                    "Product removed successfully!"

            });

        } catch (error) {

            console.error(
                "Product removal error:",
                error.message
            );

            res.status(500).json({
                message:
                    "Unable to remove product."
            });
        }
    }
);


module.exports = router;