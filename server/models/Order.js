
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    // Customer who placed the order
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // Products included in the order
    orderItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },

        name: {
          type: String,
          required: true
        },

        image: {
          type: String,
          required: true
        },

        price: {
          type: Number,
          required: true,
          min: 0
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        }
      }
    ],

    // Customer shipping information
    shippingAddress: {
      name: {
        type: String,
        required: true
      },

      email: {
        type: String,
        required: true
      },

      phone: {
        type: String,
        required: true
      },

      address: {
        type: String,
        required: true
      },

      city: {
        type: String,
        required: true
      },

      state: {
        type: String,
        required: true
      },

      pincode: {
        type: String,
        required: true
      }
    },

    // Payment information
    paymentMethod: {
      type: String,
      enum: ['Razorpay', 'COD'],
      default: 'Razorpay'
    },

    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed'],
      default: 'Pending'
    },

    paymentDetails: {
      razorpayOrderId: {
        type: String,
        default: ''
      },

      razorpayPaymentId: {
        type: String,
        default: ''
      }
    },

    // Price calculations
    itemsPrice: {
      type: Number,
      required: true,
      min: 0
    },

    shippingPrice: {
      type: Number,
      required: true,
      min: 0
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0
    },

    // Order delivery status
    orderStatus: {
      type: String,
      enum: [
        'Processing',
        'Confirmed',
        'Shipped',
        'Delivered',
        'Cancelled'
      ],
      default: 'Processing'
    }
  },
  {
    timestamps: true
  }
);

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
