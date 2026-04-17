const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getDB } = require("../config/db");

exports.signup = async (req, res) => {
  const db = getDB();
  const conn = await db.getConnection();

  try {
    const { name, email, password } = req.body;

    const [user] = await conn.execute("SELECT * FROM customers WHERE email=?", [
      email,
    ]);

    if (user.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    await conn.beginTransaction();

    const [result] = await conn.execute(
      "INSERT INTO customers (name,email,password) VALUES (?,?,?)",
      [name, email, hashed],
    );

    await conn.execute(
      "INSERT INTO accounts (customer_id,balance) VALUES (?,0)",
      [result.insertId],
    );

    await conn.commit();

    const token = jwt.sign({ userId: result.insertId }, process.env.JWT_SECRET);

    res.json({
      success: true,
      message: "Signup successful",
      token,
      user: {
        id: result.insertId,
        name,
        email,
      },
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({
      success: false,
      message: err.message,
    });
  } finally {
    conn.release();
  }
};

exports.login = async (req, res) => {
  const db = getDB();

  const { email, password } = req.body;

  const [users] = await db.execute("SELECT * FROM customers WHERE email=?", [
    email,
  ]);

  if (users.length === 0) {
    return res.status(400).json({
      success: false,
      message: "User not found",
    });
  }

  const user = users[0];

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(400).json({
      success: false,
      message: "Wrong password",
    });
  }

  const token = jwt.sign({ userId: user.customer_id }, process.env.JWT_SECRET);

  res.json({
    success: true,
    message: "Login successful",
    token,
    user: {
      id: user.customer_id,
      name: user.name,
      email: user.email,
    },
  });
};
