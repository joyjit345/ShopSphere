
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // USER NAME
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50
    },

    // EMAIL ADDRESS
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },

    // ENCRYPTED PASSWORD
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false
    },

    // USER ROLE
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer'
    },

    // ACCOUNT STATUS
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// CREATE USER MODEL
const User = mongoose.model('User', userSchema);

module.exports = User;
