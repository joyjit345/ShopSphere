
const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

// ==========================================
// UPLOAD IMAGE TO CLOUDINARY
// ==========================================

const uploadToCloudinary = async (file) => {
  if (!file || !file.buffer) {
    throw new Error('Invalid image file. Please select an image.');
  }

  try {
    const base64Image = file.buffer.toString('base64');
    const dataUri = `data:${file.mimetype};base64,${base64Image}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'shopsphere/products',
      resource_type: 'image',
    });

    console.log('CLOUDINARY UPLOAD SUCCESSFUL:', result.public_id);

    return result.secure_url;

  } catch (error) {
    console.error('CLOUDINARY UPLOAD FAILED!');
    console.error('HTTP CODE:', error.http_code);
    console.error('ERROR MESSAGE:', error.message);
    console.error('ERROR DETAILS:', error.error || error);

    throw new Error(
      error.error?.message ||
      error.message ||
      'Cloudinary image upload failed.'
    );
  }
};


// ==========================================
// GET ALL PRODUCTS
// GET /api/products
// Access: Public
// ==========================================

const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });

  } catch (error) {
    console.error('GET PRODUCTS ERROR:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch products.',
    });
  }
};


// ==========================================
// GET SINGLE PRODUCT
// GET /api/products/:id
// Access: Public
// ==========================================

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });

  } catch (error) {
    console.error('GET PRODUCT ERROR:', error);

    return res.status(400).json({
      success: false,
      message: 'Invalid product ID.',
    });
  }
};


// ==========================================
// CREATE PRODUCT
// POST /api/products
// Access: Admin
// ==========================================

const createProduct = async (req, res) => {
  try {
    // Check image
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a product image.',
      });
    }

    // Upload image to Cloudinary
    const imageUrl = await uploadToCloudinary(req.file);

    // Save product in MongoDB
    const product = await Product.create({
      ...req.body,
      image: imageUrl,
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    });

  } catch (error) {
    console.error('CREATE PRODUCT ERROR:', error);

    return res.status(error.http_code || 500).json({
      success: false,
      message: error.message || 'Failed to create product.',
    });
  }
};


// ==========================================
// UPDATE PRODUCT
// PUT /api/products/:id
// Access: Admin
// ==========================================

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Update other product fields
    Object.assign(product, req.body);

    // Upload new image if provided
    if (req.file) {
      const imageUrl = await uploadToCloudinary(req.file);
      product.image = imageUrl;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
    });

  } catch (error) {
    console.error('UPDATE PRODUCT ERROR:', error);

    return res.status(error.http_code || 500).json({
      success: false,
      message: error.message || 'Failed to update product.',
    });
  }
};


// ==========================================
// DELETE PRODUCT
// DELETE /api/products/:id
// Access: Admin
// ==========================================

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });

  } catch (error) {
    console.error('DELETE PRODUCT ERROR:', error);

    return res.status(400).json({
      success: false,
      message: 'Failed to delete product.',
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
