
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        seller: {
            type: String,
            required: true,
            trim: true
        },

        sellerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        department: {
            type: String,
            required: true,
            trim: true
        },

        year: {
            type: String,
            required: true,
            trim: true
        },

        image: {
            type: String,
            default: "images/default-component.jpg"
        },

        status: {
            type: String,
            enum: ["pending", "published", "in_process", "sold", "removed"],
            default: "published"
        }
    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.models.Product ||
    mongoose.model("Product", productSchema);