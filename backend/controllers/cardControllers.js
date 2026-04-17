const { getDB } = require("../config/db");

// ================= ADD CARD =================
exports.addCard = async (req, res) => {
  const conn = await getDB().getConnection();

  try {
    const { cardHolder, cardNumber, cardType, startDate, endDate } = req.body;

    await conn.execute(
      `INSERT INTO cards 
      (customer_id, card_holder, card_number, card_type, start_date, end_date, card_limit, used_amount)
      VALUES (?,?,?,?,?,?,?,?)`,
      [
        req.user.userId,
        cardHolder,
        cardNumber,
        cardType,
        startDate || null,
        endDate || null,
        50000, // default limit
        0,
      ],
    );

    res.json({ success: true, message: "Card added" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  } finally {
    conn.release();
  }
};

// ================= GET CARDS =================
exports.getCards = async (req, res) => {
  const db = getDB();

  const [cards] = await db.execute(
    "SELECT * FROM cards WHERE customer_id=? ORDER BY created_at DESC",
    [req.user.userId],
  );

  res.json({ success: true, data: cards || [] });
};

// ================= PAY CARD (WITH DUE) =================
exports.payWithCard = async (req, res) => {
  const conn = await getDB().getConnection();

  try {
    const { cardId, amount, description } = req.body;

    await conn.beginTransaction();

    const [[card]] = await conn.execute(
      "SELECT * FROM cards WHERE card_id=? FOR UPDATE",
      [cardId],
    );

    if (!card) throw new Error("Card not found");

    const available = Number(card.card_limit) - Number(card.used_amount);

    if (amount > available) {
      throw new Error("Insufficient limit");
    }

    const newUsed = Number(card.used_amount) + Number(amount);

    await conn.execute("UPDATE cards SET used_amount=? WHERE card_id=?", [
      newUsed,
      cardId,
    ]);

    // ✅ CREATE DUE (30 DAYS)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    await conn.execute(
      `INSERT INTO card_dues (card_id, amount, due_date)
       VALUES (?,?,?)`,
      [cardId, amount, dueDate],
    );

    await conn.execute(
      `INSERT INTO card_transactions (card_id, type, amount, description)
       VALUES (?,?,?,?)`,
      [cardId, "payment", amount, description || "Card payment"],
    );

    await conn.commit();

    res.json({
      success: true,
      message: "Payment successful + Due created",
    });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ success: false, error: err.message });
  } finally {
    conn.release();
  }
};

// ================= EMI =================
exports.convertToEMI = async (req, res) => {
  const db = getDB();

  const { cardId, amount, months } = req.body;

  await db.execute(
    `INSERT INTO card_transactions (card_id, type, amount, description)
     VALUES (?,?,?,?)`,
    [cardId, "emi", amount, `EMI for ${months} months`],
  );

  res.json({ success: true, message: "EMI created" });
};

// ================= DETAILS (HISTORY + DUES) =================
exports.getCardDetails = async (req, res) => {
  const db = getDB();
  const { cardId } = req.params;

  const [[card]] = await db.execute("SELECT * FROM cards WHERE card_id=?", [
    cardId,
  ]);

  const [transactions] = await db.execute(
    "SELECT * FROM card_transactions WHERE card_id=? ORDER BY created_at DESC",
    [cardId],
  );

  const [dues] = await db.execute(
    "SELECT * FROM card_dues WHERE card_id=? ORDER BY due_date ASC",
    [cardId],
  );

  res.json({
    success: true,
    data: { card, transactions, dues },
  });
};

// ================= PAY DUE =================
// ================= PAY DUE (FIXED) =================
exports.payDue = async (req, res) => {
  const conn = await getDB().getConnection();

  try {
    const { dueId } = req.body;
    const userId = req.user.userId;

    if (!dueId) {
      return res.status(400).json({
        success: false,
        error: "dueId is required",
      });
    }

    await conn.beginTransaction();

    // 1. Get due with lock
    const [[due]] = await conn.execute(
      `SELECT * FROM card_dues WHERE due_id=? FOR UPDATE`,
      [dueId],
    );

    if (!due) throw new Error("Due not found");

    if (due.status === "paid") {
      throw new Error("Due already paid");
    }

    // 2. Get card with lock (and verify ownership)
    const [[card]] = await conn.execute(
      `SELECT * FROM cards 
       WHERE card_id=? AND customer_id=? FOR UPDATE`,
      [due.card_id, userId],
    );

    if (!card) throw new Error("Card not found");

    // 3. Mark due as paid
    await conn.execute(`UPDATE card_dues SET status='paid' WHERE due_id=?`, [
      dueId,
    ]);

    // 4. FREE CREDIT LIMIT (MOST IMPORTANT PART)
    const newUsedAmount = Number(card.used_amount || 0) - Number(due.amount);

    await conn.execute(`UPDATE cards SET used_amount=? WHERE card_id=?`, [
      newUsedAmount < 0 ? 0 : newUsedAmount,
      due.card_id,
    ]);

    await conn.commit();

    res.json({
      success: true,
      message: "Due paid successfully",
      freedAmount: due.amount,
      newUsedAmount,
    });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({
      success: false,
      error: err.message,
    });
  } finally {
    conn.release();
  }
};
