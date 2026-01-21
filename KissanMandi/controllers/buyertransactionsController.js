const Order = require("../models/Order");

exports.listTransactions = async (req, res) => {
  try {
    const buyerId = req.session.user._id;

    const transactions = await Order.find({ buyer: buyerId })
      .populate("crop", "name price")
      .sort({ createdAt: -1 })
      .lean();

    res.render("buyer/transactions", {
      transactions,
      buyer: req.session.user
    });

  } catch (err) {
    console.error("Buyer Transactions Error:", err);
    res.status(500).send("Error loading buyer transactions");
  }
};
