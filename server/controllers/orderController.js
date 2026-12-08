
const mongoose = require('mongoose');

const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private

const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod
    } = req.body;

    // Validate order items
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.'
      });
    }

    // Validate shipping information
    const requiredFields = [
      'name',
      'email',
      'phone',
      'address',
      'city',
      'state',
      'pincode'
    ];

    if (
      !shippingAddress ||
      requiredFields.some(
        (field) =>
          !shippingAddress[field] ||
          !String(shippingAddress[field]).trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide complete shipping information.'
      });
    }

    // Validate payment method
    const selectedPaymentMethod = paymentMethod || 'Razorpay';

    if (!['Razorpay', 'COD'].includes(selectedPaymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method.'
      });
    }

    // Validate product IDs and quantities
    const requestedItems = new Map();

    for (const item of orderItems) {
      if (
        !item.product ||
        !mongoose.Types.ObjectId.isValid(item.product) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product or quantity.'
        });
      }

      const productId = String(item.product);

      requestedItems.set(
        productId,
        (requestedItems.get(productId) || 0) + item.quantity
      );
    }

    let createdOrder;

    // Create order and update stock using transaction
    await session.withTransaction(async () => {
      const products = await Product.find({
        _id: { $in: [...requestedItems.keys()] }
      }).session(session);

      if (products.length !== requestedItems.size) {
        throw new Error('One or more products no longer exist.');
      }

      const orderItemsForDatabase = [];
      let itemsPrice = 0;

      for (const product of products) {
        const quantity = requestedItems.get(String(product._id));

        if (product.stock < quantity) {
          throw new Error(
            `${product.name} does not have enough stock.`
          );
        }

        orderItemsForDatabase.push({
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity
        });

        itemsPrice += product.price * quantity;
      }

      // Free shipping on orders of ₹3,000 or more
      const shippingPrice = itemsPrice >= 3000 ? 0 : 99;
      const totalPrice = itemsPrice + shippingPrice;

      // Reduce stock safely
      for (const item of orderItemsForDatabase) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            stock: { $gte: item.quantity }
          },
          {
            $inc: { stock: -item.quantity }
          },
          {
            new: true,
            session
          }
        );

        if (!updatedProduct) {
          throw new Error(
            `${item.name} is no longer available in the requested quantity.`
          );
        }
      }

      const orders = await Order.create(
        [
          {
            user: req.user._id,
            orderItems: orderItemsForDatabase,
            shippingAddress,
            paymentMethod: selectedPaymentMethod,
            paymentStatus: 'Pending',
            itemsPrice,
            shippingPrice,
            totalPrice,
            orderStatus: 'Processing'
          }
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      order: createdOrder
    });

  } catch (error) {
    console.error('Create order error:', error);

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to create order.'
    });

  } finally {
    await session.endSession();
  }
};


// @desc    Get logged-in user's orders
// @route   GET /api/orders/myorders
// @access  Private

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    }).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error('Get my orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch your orders.'
    });
  }
};


// @desc    Get a single order by ID
// @route   GET /api/orders/:id
// @access  Private

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate order ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.'
      });
    }

    // Find order belonging to logged-in user
    const order = await Order.findOne({
      _id: id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order details fetched successfully.',
      order
    });

  } catch (error) {
    console.error('Get order details error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch order details.'
    });
  }
};


module.exports = {
  createOrder,
  getMyOrders,
  getOrderById
};
