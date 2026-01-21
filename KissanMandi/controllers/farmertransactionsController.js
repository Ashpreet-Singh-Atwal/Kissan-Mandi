const Order = require("../models/Order");

exports.listTransactions = async (req, res) => {
  try {
    const farmerId = req.session.user._id.toString();

    const orders = await Order.find()
      .populate({
        path: "crop",
        select: "name price farmer"
      })
      .populate("buyer", "name")
      .sort({ createdAt: -1 })
      .lean();

    const transactions = orders.filter(o =>
      o.crop &&
      o.crop.farmer &&
      o.crop.farmer.toString() === farmerId
    );

    res.render("farmer/transactions", {
      transactions,
      farmer: req.session.user
    });

  } catch (err) {
    console.error("Farmer Transactions Error:", err);
    res.status(500).send("Error loading transactions");
  }
};
