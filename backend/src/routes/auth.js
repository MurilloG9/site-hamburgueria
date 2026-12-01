import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Muitas tentativas. Tente novamente em alguns minutos." },
});

function issueToken(user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "12h" });
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

router.post("/register", authLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (
      typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80 ||
      typeof email !== "string" || !emailPattern.test(email.trim()) || email.length > 254 ||
      typeof password !== "string" || password.length < 8 || password.length > 128
    ) {
      return res.status(400).json({ message: "Informe nome, e-mail valido e senha entre 8 e 128 caracteres." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    return res.status(201).json(issueToken(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Este e-mail ja esta cadastrado." });
    }
    return next(error);
  }
});

router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Informe e-mail e senha." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "E-mail ou senha invalidos." });
    }

    return res.json(issueToken(user));
  } catch (error) {
    return next(error);
  }
});

export default router;
