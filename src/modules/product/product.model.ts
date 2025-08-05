import mongoose, { Schema, Model, model } from "mongoose";
import { IProduct } from "./IProduct";

const productSchema: Schema<IProduct> = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Please enter the product title!"],
    },
    description: {
        type: String,
    },
    price: {
        type: Number,
        default: 0,
    },
    retailPrice: {
        type: Number,
        default: 0,
    },
    deliverable: {
        type: Boolean,
        default: false,
    },
    collectable: {
        type: Boolean,
        default: false,
    },
    images: [{
        type: String,
        default: null,
    }],
    deleted: {
        type: Boolean,
        default: false
    },
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const ProductModel: Model<IProduct> = model<IProduct>("Product", productSchema);

export default ProductModel;
