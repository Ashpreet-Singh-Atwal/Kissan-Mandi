const Crop = require("../models/Crop");
const Order = require("../models/Order");
const User = require("../models/User");
const weatherService = require("../services/weatherService");

exports.dashboard = async (req, res) => {
  try {
    const farmerId = req.session.user._id;

    const farmer = await User.findById(farmerId).lean();

    const crops = await Crop.find({ farmer: farmerId }).lean();

    let weather = null;
    try {
      weather = await weatherService.getWeather(
        farmer.farmLocation || "Punjab"
      );
    } catch (err) {
      weather = null;
    }

    const orders = await Order.find({
      crop: { $in: crops.map(c => c._id) }
    }).lean();

    const activeListings = crops.filter(
      c => c.status === "active"
    ).length;

    const totalRevenue = orders
      .filter(o => o.status !== "cancelled")
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    const pendingOrders = orders.filter(o =>
      ["placed", "processing", "shipped"].includes(o.status)
    ).length;

    const recentCrops = [...crops]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const MSP_MASTER = [
      { crop: "Wheat", msp: 2150 },
      { crop: "Rice", msp: 1800 },
      { crop: "Paddy", msp: 1940 },
      { crop: "Maize", msp: 1700 },
      { crop: "Barley", msp: 1600 },
      { crop: "Mustard", msp: 4100 }
    ];

    const mspList = recentCrops.map(crop => {
      const match = MSP_MASTER.find(
        m => m.crop.toLowerCase() === crop.name.toLowerCase()
      );
      return {
        name: crop.name,
        listedPrice: crop.price,
        msp: match ? match.msp : null
      };
    });

    res.render("farmerDashboard", {
      farmer,
      weather,
      stats: {
        activeListings,
        totalRevenue,
        pendingOrders,
        avgRating: 0
      },
      recentCrops,
      mspList,
      recentActivities: []
    });

  } catch (error) {
    console.error("Farmer Dashboard Error:", error);
    res.status(500).send("Error loading dashboard");
  }
};


exports.transactions = async (req, res) => {
  try {
    const farmerId = req.session.user._id;

    const crops = await Crop.find({ farmer: farmerId }).select("_id");
    const cropIds = crops.map(c => c._id);

    const transactions = await Order.find({
      crop: { $in: cropIds }
    })
      .populate("crop", "name")
      .populate("buyer", "name")
      .sort({ createdAt: -1 })
      .lean();

    res.render("farmer/transactions", {
      transactions,
      farmer: req.session.user
    });

  } catch (err) {
    console.error("Farmer Transactions Error:", err);
    res.status(500).send("Error loading transactions");
  }
};


exports.profilePage = async (req, res) => {
  try {
    const farmer = await User.findById(req.session.user._id).lean();
    res.render("farmer/profile", { farmer });
  } catch (err) {
    console.error("Farmer Profile Error:", err);
    res.status(500).send("Error loading profile");
  }
};


exports.activeListings = async (req, res) => {
  try {
    const farmerId = req.session.user._id;

    const listings = await Crop.find({
      farmer: farmerId,
      status: "active"
    }).lean();

    res.render("farmer/activeListings", { listings });

  } catch (err) {
    console.error("Active Listings Error:", err);
    res.status(500).send("Error loading active listings");
  }
};
