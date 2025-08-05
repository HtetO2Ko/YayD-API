import mongoose, { Schema, Model, model } from "mongoose";
import { ISale } from "./ISale";

const saleSchema: Schema<ISale> = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: [true, "Please enter the customer!"],
    },
    saleBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please enter the user!"],
    },
    products: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Please enter the product!"],
        },
        qty: {
            type: Number,
            required: [true, "Please enter the product quantity!"],
        },
        amount: {
            type: Number,
            default: 0,
        }
        
    }],
    totalAmount: {
        type: Number,
        default: 0,
    },
    receiveAmount: {
        type: Number,
        default: 0,
    },
    balanceDue: {
        type: Number,
        default: 0,
    },
    returnProducts: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Please enter the return product!"],
        },
        qty: {
            type: Number,
            required: [true, "Please enter the return product quantity!"],
        },
    }],
    totalReturnQty: { type: Number, default: 0 },
    remark: { type: String },
    deleted: {
        type: Boolean,
        default: false,
    },
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const SaleModel: Model<ISale> = model<ISale>("Sale", saleSchema);

export default SaleModel;
