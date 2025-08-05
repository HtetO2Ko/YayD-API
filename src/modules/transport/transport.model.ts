import mongoose, { Schema, Model, model } from "mongoose";
import { ITransport } from "./ITransport";

const transportSchema: Schema<ITransport> = new mongoose.Schema({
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
        soldQty: {
            type: Number,
            default: 0,
        },
        amount: {
            type: Number,
            default: 0,
        }
        
    }],
    totalQty: {
        type: Number,
        default: 0,
    },
    totalAmount: {
        type: Number,
        default: 0,
    },
    deliveryMan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please enter the delivery man!"],
    },
    route: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Route",
        required: [true, "Please enter the route!"],
    },
    description: { type: String },
    remark: { type: String },
    status: { type: Boolean },
    deleted: { type: Boolean, default: false},
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const TransportModel: Model<ITransport> = model<ITransport>("Transport", transportSchema);

export default TransportModel;
