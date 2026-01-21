const User = require("../models/User");

exports.viewProfile = async (req, res) => {
  try {
    const buyer = await User.findById(req.session.user._id).lean();
    res.render("buyer/profile", { buyer });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).send("Error loading profile");
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const buyerId = req.session.user._id;
    const { name, phone } = req.body;

    await User.findByIdAndUpdate(buyerId, { name, phone });

    req.session.user = await User.findById(buyerId);

    res.redirect("/buyer/profile");
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).send("Error updating profile");
  }
};
