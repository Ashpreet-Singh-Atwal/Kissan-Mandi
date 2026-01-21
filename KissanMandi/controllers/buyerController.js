const Crop = require("../models/Crop");
const Order = require("../models/Order");
const User = require("../models/User");
const mongoose = require("mongoose");

exports.dashboard = async (req, res) => {
  try {
    const buyerId = req.session.user._id;
    const buyerObjectId = new mongoose.Types.ObjectId(buyerId);

    const buyer = await User.findById(buyerId).lean();

    const crops = await Crop.find({ status: "active" })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("farmer", "name farmLocation")
      .lean();

    const recentOrders = await Order.find({ buyer: buyerId })
      .populate("crop")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const totalOrders = await Order.countDocuments({ buyer: buyerId });

    const totalSpentAgg = await Order.aggregate([
      {
        $match: {
          buyer: buyerObjectId,
          status: { $ne: "cancelled" }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" }
        }
      }
    ]);

    const totalSpent = totalSpentAgg.length ? totalSpentAgg[0].total : 0;

    const activeShipments = await Order.countDocuments({
      buyer: buyerId,
      status: { $in: ["placed", "processing", "shipped"] }
    });

    const favoritesCount = Array.isArray(buyer.favorites)
      ? buyer.favorites.length
      : 0;

    const trustedFarmers = await User.countDocuments({ role: "farmer" });

    res.render("buyerDashboard", {
      buyer,
      crops,
      recentOrders,
      totalOrders,
      totalSpent,
      activeShipments,
      favorites: favoritesCount,
      trustedFarmers,
      stats: { unreadNotifications: 0 }
    });

  } catch (err) {
    console.error("Buyer dashboard error:", err);
    res.status(500).send("Error loading buyer dashboard");
  }
};
