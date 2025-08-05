import mongoose, { Schema, Model, model } from "mongoose";
import { IRetailSale } from "./IRetailSale";

const retailSaleSchema: Schema<IRetailSale> = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter the customer name!"],
    },
    phone: {
        type: String,
        required: [true, "Please enter the customer phone!"],
    },
    email: { type: String },
    address: { type: String },
    products: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Please enter the product!"],
        },
        qty: {
            type: Number,
            required: true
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
    saleBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please enter the seller!"],
    },
    deleted: {
        type: Boolean,
        default: false,
    },
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const RetailSaleModel: Model<IRetailSale> = model<IRetailSale>("RetailSale", retailSaleSchema);

export default RetailSaleModel;
