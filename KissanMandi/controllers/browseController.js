const Crop = require("../models/Crop");
const User = require("../models/User");

exports.listCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ status: "active" })
      .populate("farmer", "name farmLocation")
      .sort({ createdAt: -1 })
      .lean();

    const buyer = await User.findById(req.session.user._id)
      .select("favorites")
      .lean();

    res.render("buyer/browse", {
      crops,
      buyer
    });
  } catch (err) {
    console.error("Browse crops error:", err);
    res.status(500).send("Error loading crops");
  }
};

exports.cropDetails = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id)
      .populate("farmer", "name farmLocation phone")
      .lean();

    if (!crop) return res.send("Crop not found");

    res.render("buyer/cropDetails", { crop });
  } catch (err) {
    console.error("Crop detail error:", err);
    res.status(500).send("Error loading crop details");
  }
};

exports.buyPage = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id)
      .populate("farmer", "name farmLocation phone")
      .lean();

    if (!crop) return res.send("Crop not found");

    res.render("buyer/buyCrop", { crop });
  } catch (err) {
    console.error("Buy page error:", err);
    res.status(500).send("Error loading buy page");
  }
};
