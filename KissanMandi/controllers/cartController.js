const Crop = require("../models/Crop");
const Order = require("../models/Order");

exports.addToCart = async (req, res) => {
  try {
    const { cropId, quantity } = req.body;

    const qty = Number(quantity);
    if (!qty || qty <= 0) return res.send("Invalid quantity");

    const crop = await Crop.findById(cropId);
    if (!crop) return res.send("Crop not found");

    if (qty > crop.quantity) {
      return res.send("Not enough stock available!");
    }

    const totalPrice = Math.round(qty * crop.price);

    await Order.create({
      crop: cropId,
      buyer: req.session.user._id,
      quantity: qty,
      totalPrice,
      status: "placed"
    });

    // reduce stock
    crop.quantity -= qty;

    if (crop.quantity <= 0) crop.status = "sold";
    await crop.save();

    res.redirect("/buyer/orders");

  } catch (err) {
    console.error("Buy error:", err);
    res.status(500).send("Error creating order");
  }
};


exports.buyPage = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id).lean();
    if (!crop || crop.status !== "active") {
      return res.send("Crop not available");
    }

    res.render("buyer/buyCrop", {
      crop,
      buyer: req.session.user
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading buy page");
  }
};

exports.confirmBuy = async (req, res) => {
  try {
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (!qty || qty <= 0) return res.send("Invalid quantity");

    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.send("Crop not found");

    if (qty > crop.quantity) {
      return res.send("Not enough stock available");
    }

    const totalPrice = qty * crop.price;

    await Order.create({
      crop: crop._id,
      buyer: req.session.user._id,
      quantity: qty,
      totalPrice,
      status: "placed"
    });

    crop.quantity -= qty;
    if (crop.quantity === 0) crop.status = "sold";
    await crop.save();

    res.redirect("/buyer/orders");

  } catch (err) {
    console.error(err);
    res.status(500).send("Error placing order");
  }
};
