import mongoose, { Schema, Model, model } from "mongoose";
import { IRoute } from "./IRoute";

const routeSchema: Schema<IRoute> = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Please enter the product category title!"],
    },
    description: {
        type: String,
    },
    deleted: {
        type: Boolean,
        default: false,
    },
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const RouteModel: Model<IRoute> = model<IRoute>("Route", routeSchema);

export default RouteModel;
