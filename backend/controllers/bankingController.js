const { getDB } = require("../config/db");

exports.deposit = async (req, res) => {
  const conn = await getDB().getConnection();

  try {
    const amount = Number(req.body.amount);
    const userId = req.user.userId;

    if (!amount || amount <= 0) {
      throw new Error("Invalid amount");
    }

    await conn.beginTransaction();

    const [[account]] = await conn.execute(
      "SELECT * FROM accounts WHERE customer_id=? FOR UPDATE",
      [userId],
    );

    if (!account) {
      throw new Error("Account not found");
    }

    const newBalance = Number(account.balance) + amount;

    await conn.execute("UPDATE accounts SET balance=? WHERE account_id=?", [
      newBalance,
      account.account_id,
    ]);

    await conn.execute(
      "INSERT INTO transactions (account_id, type, amount) VALUES (?,?,?)",
      [account.account_id, "deposit", amount],
    );

    await conn.commit();

    res.json({
      success: true,
      message: "Deposit successful",
      newBalance,
    });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ success: false, error: err.message });
  } finally {
    conn.release();
  }
};

// ================= WITHDRAW =================
exports.withdraw = async (req, res) => {
  const conn = await getDB().getConnection();

  try {
    const amount = Number(req.body.amount);
    const userId = req.user.userId;

    if (!amount || amount <= 0) {
      throw new Error("Invalid amount");
    }

    await conn.beginTransaction();

    const [[account]] = await conn.execute(
      "SELECT * FROM accounts WHERE customer_id=? FOR UPDATE",
      [userId],
    );

    if (!account) {
      throw new Error("Account not found");
    }

    const currentBalance = Number(account.balance);

    if (currentBalance < amount) {
      throw new Error("Insufficient funds");
    }

    const newBalance = currentBalance - amount;

    await conn.execute("UPDATE accounts SET balance=? WHERE account_id=?", [
      newBalance,
      account.account_id,
    ]);

    await conn.execute(
      "INSERT INTO transactions (account_id, type, amount) VALUES (?,?,?)",
      [account.account_id, "withdraw", amount],
    );

    await conn.commit();

    res.json({
      success: true,
      message: "Withdrawal successful",
      newBalance,
    });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ success: false, error: err.message });
  } finally {
    conn.release();
  }
};

// ================= GET ACCOUNT =================
exports.getAccount = async (req, res) => {
  const db = getDB();

  const [[account]] = await db.execute(
    `SELECT a.balance, c.name, c.email, a.account_id
     FROM accounts a
     JOIN customers c ON a.customer_id = c.customer_id
     WHERE c.customer_id = ?`,
    [req.user.userId],
  );

  if (!account) {
    return res.status(404).json({
      success: false,
      error: "Account not found",
    });
  }

  res.json({
    success: true,
    balance: Number(account.balance),
    customerName: account.name,
    email: account.email,
    accountId: account.account_id,
  });
};

// ================= GET TRANSACTIONS =================
exports.getTransactions = async (req, res) => {
  const db = getDB();

  try {
    const [[account]] = await db.execute(
      "SELECT account_id FROM accounts WHERE customer_id = ?",
      [req.user.userId],
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    const [transactions] = await db.execute(
      "SELECT * FROM transactions WHERE account_id = ? ORDER BY created_at DESC",
      [account.account_id],
    );

    res.json({
      success: true,
      data: transactions.map((t) => ({
        id: t.transaction_id,
        type: t.type,
        amount: Number(t.amount),
        date: t.created_at,
      })),
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
