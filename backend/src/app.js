const express = require("express");
const cors = require("cors");
require("dotenv").config();

const path = require("path");

const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const variantRoutes = require("./routes/variantRoutes");
const orderRoutes = require("./routes/orderRoutes");
const uploadController = require("./controllers/uploadController");
<<<<<<< HEAD
const ocrController = require("./controllers/ocrController");
=======
>>>>>>> 4f3ed960d71b21db94445c26d329c698d742c9f5


const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/variants", variantRoutes);
app.use("/api/orders", orderRoutes);
app.post("/api/upload", uploadController.upload.single("image"), uploadController.uploadImage);
<<<<<<< HEAD
app.post("/api/ocr/scan", ocrController.upload.single("image"), ocrController.scanImage);
=======
>>>>>>> 4f3ed960d71b21db94445c26d329c698d742c9f5




// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: err.message
    });
});

module.exports = app;
