const express = require("express");
const router = express.Router();

const { requireBuyer } = require("../middleware/authMiddleware");

const buyerController = require("../controllers/buyerController");
const browseController = require("../controllers/browseController");
const orderController = require("../controllers/orderController");
const cartController = require("../controllers/cartController");
const favoritesController = require("../controllers/favoritesController");
const farmersController = require("../controllers/farmersController");
const marketController = require("../controllers/marketController");
const transactionsController = require("../controllers/buyertransactionsController");
const profileController = require("../controllers/buyerprofileController");

// BUYER DASHBOARD
router.get("/dashboard", requireBuyer, buyerController.dashboard);

// BROWSE
router.get("/browse", requireBuyer, browseController.listCrops);
router.get("/crop/:id", requireBuyer, browseController.cropDetails);

// BUYING PAGE (NEW!)
// router.get("/buy/:id", requireBuyer, browseController.buyPage);
// router.post("/buy/:id", requireBuyer, cartController.addToCart);
router.get("/buy/:id", requireBuyer, cartController.buyPage);
router.post("/buy/:id", requireBuyer, cartController.confirmBuy);


// DIRECT CART ADD (OLD WAY)
router.post("/cart/add", requireBuyer, cartController.addToCart);

// ORDERS
router.get("/orders", requireBuyer, orderController.listOrders);
router.get("/orders/:id", requireBuyer, orderController.viewOrder);

router.post("/orders/:id/cancel", requireBuyer, orderController.cancelOrder);

// FAVORITES
router.post("/favorites/toggle", requireBuyer, favoritesController.toggleFavorite);
router.get("/favorites", requireBuyer, favoritesController.listFavorites);

// FARMERS
router.get("/farmers", requireBuyer, farmersController.listFarmers);
router.get("/farmers/:id", requireBuyer, farmersController.viewFarmer);

// MARKET
router.get("/market-prices", requireBuyer, marketController.marketPrices);
router.get("/msp-list", requireBuyer, marketController.mspList);

// TRANSACTIONS
router.get("/transactions", requireBuyer, transactionsController.listTransactions);

// PROFILE
router.get("/profile", requireBuyer, profileController.viewProfile);
router.post("/profile/update", requireBuyer, profileController.updateProfile);

module.exports = router;
