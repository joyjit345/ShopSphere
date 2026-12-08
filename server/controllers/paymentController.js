
const crypto = require('crypto');

const Order = require('../models/Order');
const razorpay = require('../config/razorpay');

// @desc    Create Razorpay payment order
// @route   POST /api/payments/razorpay/order/:orderId
// @access  Private

const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'This order has already been paid.'
      });
    }

    // Reuse an existing Razorpay order when available
    if (order.paymentDetails?.razorpayOrderId) {
      return res.status(200).json({
        success: true,
        message: 'Payment order already exists.',
        key: process.env.RAZORPAY_KEY_ID,
        razorpayOrderId: order.paymentDetails.razorpayOrderId,
        amount: Math.round(order.totalPrice * 100),
        currency: 'INR',
        orderId: order._id
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(order.totalPrice * 100),
      currency: 'INR',
      receipt: `order_${order._id}`
    });

    order.paymentDetails = {
      ...order.paymentDetails?.toObject?.(),
      razorpayOrderId: razorpayOrder.id
    };

    await order.save();

    return res.status(201).json({
      success: true,
      message: 'Razorpay order created successfully.',
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      orderId: order._id
    });

  } catch (error) {
    console.error('Razorpay order creation error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create Razorpay payment order.'
    });
  }
};


// @desc    Verify Razorpay payment
// @route   POST /api/payments/razorpay/verify
// @access  Private

const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification details are incomplete.'
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    if (order.paymentStatus === 'Paid') {
      return res.status(200).json({
        success: true,
        message: 'Payment has already been verified.',
        order
      });
    }

    if (
      order.paymentDetails?.razorpayOrderId !== razorpay_order_id
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Razorpay order reference.'
      });
    }

    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const signatureBuffer = Buffer.from(generatedSignature);
    const receivedSignatureBuffer = Buffer.from(razorpay_signature);

    if (
      signatureBuffer.length !== receivedSignatureBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        receivedSignatureBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.'
      });
    }

    order.paymentStatus = 'Paid';
    order.orderStatus = 'Confirmed';

    order.paymentDetails = {
      ...order.paymentDetails?.toObject?.(),
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id
    };

    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully.',
      order
    });

  } catch (error) {
    console.error('Razorpay payment verification error:', error);

    return res.status(500).json({
      success: false,
      message: 'Payment verification failed.'
    });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment
};
