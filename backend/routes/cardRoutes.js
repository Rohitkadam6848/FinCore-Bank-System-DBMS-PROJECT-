const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const {
  addCard,
  getCards,
  getCardDetails,
  payDue,
  payWithCard,
  convertToEMI,
} = require("../controllers/cardControllers.js");

// ================= ROUTES =================
router.post("/add", auth, addCard);
router.get("/", auth, getCards);

router.post("/pay", auth, payWithCard);
router.post("/emi", auth, convertToEMI);

router.get("/details/:cardId", auth, getCardDetails);
router.post("/pay-due", auth, payDue);

module.exports = router;
