
const User = require('../models/User');
const Order = require('../models/Order');

// ==========================================
// GET ALL CUSTOMERS
// GET /api/admin/customers
// Access: Admin
// ==========================================

const getAllCustomers = async (req, res) => {
  try {
    // TEMPORARY DATABASE DIAGNOSTICS
    const totalUsers = await User.countDocuments();
    const customerCount = await User.countDocuments({
      role: 'customer'
    });
    const adminCount = await User.countDocuments({
      role: 'admin'
    });

    console.log('========== USER DATABASE CHECK ==========');
    console.log('Total users:', totalUsers);
    console.log('Customer accounts:', customerCount);
    console.log('Admin accounts:', adminCount);
    console.log('=========================================');

    // Fetch customers
    const customers = await User.find({
      role: 'customer'
    })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const customerIds = customers.map(
      (customer) => customer._id
    );

    // Calculate order statistics
    const orderStats = await Order.aggregate([
      {
        $match: {
          user: { $in: customerIds }
        }
      },
      {
        $group: {
          _id: '$user',
          totalOrders: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [
                { $eq: ['$paymentStatus', 'Paid'] },
                '$totalPrice',
                0
              ]
            }
          }
        }
      }
    ]);

    const statsMap = new Map(
      orderStats.map((stat) => [
        String(stat._id),
        stat
      ])
    );

    const customersWithStats = customers.map((customer) => {
      const stats = statsMap.get(String(customer._id));

      return {
        ...customer,
        totalOrders: stats?.totalOrders || 0,
        totalSpent: stats?.totalSpent || 0
      };
    });

    return res.status(200).json({
      success: true,
      count: customersWithStats.length,
      customers: customersWithStats
    });

  } catch (error) {
    console.error('Get customers error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customers.'
    });
  }
};

module.exports = {
  getAllCustomers
};
