const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  deposit,
  withdraw,
  getAccount,
  getTransactions,
} = require("../controllers/bankingController");

router.post("/deposit", auth, deposit);
router.post("/withdraw", auth, withdraw);
router.get("/account", auth, getAccount);
router.get("/transactions", auth, getTransactions);

module.exports = router;
