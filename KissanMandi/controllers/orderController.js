const Order = require("../models/Order");
const Crop = require("../models/Crop");

exports.listOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.session.user._id })
      .populate("crop")
      .sort({ createdAt: -1 });

    res.render("buyer/orders", { orders });
  } catch (err) {
    console.error("List orders error:", err);
    res.status(500).send("Error loading orders");
  }
};

exports.viewOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("crop")
      .populate("buyer");

    if (!order) return res.status(404).send("Order not found");

    res.render("buyer/orderDetails", { order });
  } catch (err) {
    console.error("Order details error:", err);
    res.status(500).send("Error loading order details");
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.send("Order not found");

    if (order.status === "delivered" || order.status === "cancelled") {
      return res.redirect("/buyer/orders");
    }

    const crop = await Crop.findById(order.crop);
    if (crop) {
      crop.quantity += order.quantity;
      crop.status = "active";
      await crop.save();
    }

    order.status = "cancelled";
    await order.save();

    res.redirect("/buyer/orders");

  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).send("Error cancelling order");
  }
};
