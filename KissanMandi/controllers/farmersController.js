const User = require("../models/User");
const Crop = require("../models/Crop");

exports.listFarmers = async (req, res) => {
  try {
    const farmers = await User.find({ role: "farmer" }).lean();

    for (let farmer of farmers) {
      farmer.cropCount = await Crop.countDocuments({
        farmer: farmer._id,
        status: "active"
      });
    }

    res.render("buyer/farmers", { farmers });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading farmers");
  }
};

exports.viewFarmer = async (req, res) => {
  try {
    const farmer = await User.findById(req.params.id).lean();
    if (!farmer) return res.status(404).send("Farmer not found");

    const crops = await Crop.find({
      farmer: farmer._id,
      status: "active"
    }).lean();

    res.render("buyer/farmerDetails", {
      farmer,
      crops,
      cropCount: crops.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading farmer details");
  }
};
