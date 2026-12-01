import mongoose from "mongoose";
import { CATEGORIES } from "../constants.js";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    price: { type: Number, required: true, min: 0, max: 1000000 },
    category: { type: String, required: true, enum: CATEGORIES },
    image: { type: String, trim: true, maxlength: 2048, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
