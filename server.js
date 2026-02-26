const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = "secret123";

// test route
app.get("/", (req, res) => {
  res.send("API is working ✅");
});

// LOGIN route
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email & password required" });
  }

  const token = jwt.sign(
    { id: "demoUserId", role: "admin", email },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  return res.json({
    token,
    user: {
      id: "demoUserId",
      fullName: "Demo User",
      email,
      role: "admin",
    },
  });
});

// JWT middleware
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization; // "Bearer xxx"
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Invalid Authorization format" });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
    // ====== Properties (TEMP in-memory DB) ======
    
let properties = [
  {
    id: "p1",
    title: "2 xonali квартира, Yunusobod",
    price: 55000,
    address: "Toshkent, Yunusobod",
    status: "available", // available | sold | rented
    createdAt: new Date().toISOString(),
  },
];

// GET all
app.get("/api/properties", authMiddleware, (req, res) => {
  res.json({ ok: true, data: properties });
});

// GET one
app.get("/api/properties/:id", authMiddleware, (req, res) => {
  const item = properties.find((p) => p.id === req.params.id);
  if (!item) return res.status(404).json({ ok: false, message: "Not found" });
  res.json({ ok: true, data: item });
});

// CREATE
app.post("/api/properties", authMiddleware, (req, res) => {
  const { title, price, address, status } = req.body;

  if (!title || !price || !address)
    return res.status(400).json({ ok: false, message: "title, price, address required" });

  const newItem = {
    id: "p" + Date.now(),
    title,
    price: Number(price),
    address,
    status: status || "available",
    createdAt: new Date().toISOString(),
  };

  properties.unshift(newItem);
  res.json({ ok: true, data: newItem });
});

// UPDATE
app.put("/api/properties/:id", authMiddleware, (req, res) => {
  const idx = properties.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ ok: false, message: "Not found" });

  const old = properties[idx];
  const updated = {
    ...old,
    ...req.body,
    price: req.body.price !== undefined ? Number(req.body.price) : old.price,
  };

  properties[idx] = updated;
  res.json({ ok: true, data: updated });
});

// DELETE
app.delete("/api/properties/:id", authMiddleware, (req, res) => {
  const before = properties.length;
  properties = properties.filter((p) => p.id !== req.params.id);
  if (properties.length === before) return res.status(404).json({ ok: false, message: "Not found" });

  res.json({ ok: true, message: "Deleted" });
});

  }
}

// protected route
app.get("/api/admin/me", authMiddleware, (req, res) => {
  res.json({ ok: true, user: req.user });
});
// --- In-memory DB (hozircha) ---
let properties = [
  { id: 1, title: "3 xonali uy", price: 65000, address: "Toshkent", status: "available" },
];
let nextId = 2;

// --- Properties CRUD (protected) ---

// GET all
app.get("/api/properties", authMiddleware, (req, res) => {
  res.json({ ok: true, items: properties });
});

// CREATE
app.post("/api/properties", authMiddleware, (req, res) => {
  const { title, price, address, status } = req.body || {};
  if (!title || price === undefined || !address) {
    return res.status(400).json({ message: "title, price, address required" });
  }

  const item = {
    id: nextId++,
    title: String(title),
    price: Number(price),
    address: String(address),
    status: status || "available",
  };

  properties.unshift(item);
  res.json({ ok: true, item });
});

// UPDATE
app.put("/api/properties/:id", authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  const idx = properties.findIndex((x) => x.id === id);
  if (idx === -1) return res.status(404).json({ message: "Not found" });

  const { title, price, address, status } = req.body || {};
  properties[idx] = {
    ...properties[idx],
    ...(title !== undefined ? { title: String(title) } : {}),
    ...(price !== undefined ? { price: Number(price) } : {}),
    ...(address !== undefined ? { address: String(address) } : {}),
    ...(status !== undefined ? { status: String(status) } : {}),
  };

  res.json({ ok: true, item: properties[idx] });
});

// DELETE
app.delete("/api/properties/:id", authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  const before = properties.length;
  properties = properties.filter((x) => x.id !== id);
  if (properties.length === before) return res.status(404).json({ message: "Not found" });

  res.json({ ok: true });
});

app.listen(5000, () => console.log("Server running on port 5000 🚀"));