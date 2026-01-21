const User = require("../models/User");

exports.toggleFavorite = async (req, res) => {
  try {
    const buyerId = req.session.user._id;
    const { cropId } = req.body;

    const buyer = await User.findById(buyerId);

    if (!buyer.favorites) buyer.favorites = [];

    const index = buyer.favorites.findIndex(
      id => id.toString() === cropId
    );

    if (index === -1) {
      buyer.favorites.push(cropId);
    } else {
      buyer.favorites.splice(index, 1);
    }

    await buyer.save();

    res.redirect(req.get("Referer") || "/buyer/dashboard");

  } catch (err) {
    console.error("Toggle favorite error:", err);
    res.status(500).send("Error updating favorites");
  }
};

exports.listFavorites = async (req, res) => {
  try {
    const buyer = await User.findById(req.session.user._id)
      .populate("favorites")
      .lean();

    res.render("buyer/favorites", {
      buyer,
      favorites: buyer.favorites || []
    });

  } catch (err) {
    console.error("Favorites Error:", err);
    res.status(500).send("Error loading favorites");
  }
};
