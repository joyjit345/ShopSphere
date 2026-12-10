
const mongoose = require('mongoose');

const Order = require('../models/Order');
const Product = require('../models/Product');

// ==========================================
// CREATE A NEW ORDER
// POST /api/orders
// Access: Private
// ==========================================

const createOrder = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();

    const {
      orderItems,
      shippingAddress,
      paymentMethod
    } = req.body;

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.'
      });
    }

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

    const selectedPaymentMethod = paymentMethod || 'Razorpay';

    if (!['Razorpay', 'COD'].includes(selectedPaymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method.'
      });
    }

    // Validate and combine duplicate products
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

      const shippingPrice = itemsPrice >= 3000 ? 0 : 99;
      const totalPrice = itemsPrice + shippingPrice;

      // Reserve stock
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
    if (session) {
      await session.endSession();
    }
  }
};


// ==========================================
// GET LOGGED-IN USER'S ORDERS
// GET /api/orders/myorders
// Access: Private
// ==========================================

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


// ==========================================
// GET SINGLE ORDER BY ID
// GET /api/orders/:id
// Access: Private
// ==========================================

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.'
      });
    }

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


// ==========================================
// GET ALL CUSTOMER ORDERS
// GET /api/orders
// Access: Admin
// ==========================================

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error('Get all orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch all orders.'
    });
  }
};


// ==========================================
// UPDATE ORDER STATUS
// PUT /api/orders/:id/status
// Access: Admin
// ==========================================

const updateOrderStatus = async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      'Processing',
      'Confirmed',
      'Shipped',
      'Delivered',
      'Cancelled'
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.'
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.'
      });
    }

    session = await mongoose.startSession();

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        throw new Error('Order not found.');
      }

      if (
        order.orderStatus === 'Cancelled' ||
        order.orderStatus === 'Delivered'
      ) {
        throw new Error('This order can no longer be updated.');
      }

      if (
        orderStatus === 'Delivered' &&
        order.paymentMethod === 'Razorpay' &&
        order.paymentStatus !== 'Paid'
      ) {
        throw new Error(
          'Only paid Razorpay orders can be marked as delivered.'
        );
      }

      if (
        orderStatus === 'Cancelled' &&
        order.paymentStatus === 'Paid'
      ) {
        throw new Error(
          'Paid orders require a refund before cancellation.'
        );
      }

      // Restore reserved stock when cancelling an unpaid order
      if (orderStatus === 'Cancelled') {
        for (const item of order.orderItems) {
          await Product.updateOne(
            { _id: item.product },
            {
              $inc: { stock: item.quantity }
            },
            { session }
          );
        }
      }

      order.orderStatus = orderStatus;

      // COD payment is considered collected upon delivery
      if (
        orderStatus === 'Delivered' &&
        order.paymentMethod === 'COD'
      ) {
        order.paymentStatus = 'Paid';
      }

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Update order status error:', error);

    const statusCode =
      error.message === 'Order not found.' ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to update order status.'
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
};
