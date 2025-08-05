import mongoose, { Schema, Model, model } from "mongoose";
import { ICustomer } from "./ICustomer";

const customerSchema: Schema<ICustomer> = new mongoose.Schema({
    route: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Route",
        required: [true, "Please enter the route!"],
    },
    products: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
    }],
    name: {
        type: String,
        required: [true, "Please enter the customer's name!"],
    },
    phone: {
        type: String,
        required: [true, "Please enter the customer's phone!"],
    },
    email: { type: String },
    address: { type: String },
    location: {
        lat: String,
        lon: String,
    },
    status: {
        type: Number,
        default: 1,
    },
    deleted: {
        type: Boolean,
        default: false,
    },
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const CustomerModel: Model<ICustomer> = model<ICustomer>("Customer", customerSchema);

export default CustomerModel;
