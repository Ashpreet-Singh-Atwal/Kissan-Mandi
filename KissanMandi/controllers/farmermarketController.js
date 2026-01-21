// controllers/farmermarketController.js
const marketService = require('../services/marketService'); // optional
const mspService = require('../services/mspService');
const Crop = require('../models/Crop');

exports.marketPrices = async (req, res) => {
  try {
    let market = [];

    if (marketService && typeof marketService.getMarketPrices === 'function') {
      market = await marketService.getMarketPrices();
    } else {
      const crops = await Crop.find({ status: 'active' }).limit(10).lean();
      market = crops.map(c => ({
        crop: c.name,
        price: c.price || 0
      }));
    }

    res.render('farmer/marketPrices', {
      farmer: req.session.user,
      market
    });

  } catch (err) {
    console.error('Market prices error:', err);
    res.status(500).send('Error loading market prices');
  }
};

exports.mspList = async (req, res) => {
  try {
    let mspList = [];

    if (mspService && typeof mspService.getMSPList === 'function') {
      mspList = await mspService.getMSPList();
    } else {
      mspList = [
        { crop: 'Wheat', msp: 21.5 },
        { crop: 'Rice', msp: 18 }
      ];
    }

    res.render('farmer/mspList', {
      farmer: req.session.user,
      mspList
    });

  } catch (err) {
    console.error('MSP list error:', err);
    res.status(500).send('Error loading MSP list');
  }
};
