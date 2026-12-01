import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { CATEGORIES } from "../constants.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const imagePattern = /^https?:\/\//i;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const { q = "", category = "" } = req.query;
    if (typeof q !== "string" || q.length > 100) {
      return res.status(400).json({ message: "A busca deve ter no maximo 100 caracteres." });
    }
    if (typeof category !== "string" || (category && !CATEGORIES.includes(category))) {
      return res.status(400).json({ message: "Categoria invalida." });
    }

    const filter = { owner: req.userId };
    if (q.trim()) filter.name = { $regex: escapeRegex(q.trim()), $options: "i" };
    if (category) filter.category = category;
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    return res.json(products);
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, description, price, category, image = "" } = req.body;
    if (
      typeof name !== "string" || !name.trim() || name.trim().length > 80 ||
      typeof description !== "string" || !description.trim() || description.trim().length > 500 ||
      typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 1000000 ||
      typeof category !== "string" || !CATEGORIES.includes(category) ||
      typeof image !== "string" || image.length > 2048 || (image && !imagePattern.test(image))
    ) {
      return res.status(400).json({ message: "Dados do produto invalidos. Confira nome, descricao, preco, categoria e imagem." });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price,
      category,
      image,
      owner: req.userId,
    });
    return res.status(201).json(product);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Identificador de produto invalido." });
    }
    const product = await Product.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!product) return res.status(404).json({ message: "Produto nao encontrado." });
    return res.json({ message: "Produto excluido." });
  } catch (error) {
    return next(error);
  }
});

export default router;
