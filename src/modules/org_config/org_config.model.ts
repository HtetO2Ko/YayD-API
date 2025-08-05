import mongoose, { Schema, Model, model, Document } from "mongoose";

export interface IDevice {
    deviceId: string;
    model?: string;
    os?: string;
    osVersion?: string;
    appVersion?: string;
}

export interface IOrgConfig extends Document {
    name: string;
    deviceLimit: number;
    devices: IDevice[];
    t1?: string;
    t2?: string;
    t3?: string;
}

const orgConfigSchema: Schema<IOrgConfig> = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter org name"],
    },
    deviceLimit: {
        type: Number,
        default: 3,
    },
    devices: [{
        deviceId: {
            type: String,
            required: [true, "Please enter device id"],
        },
        model: { type: String },
        os: { type: String },
        osVersion: { type: String },
        appVersion: { type: String },
    }],
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });

const OrgConfigModel: Model<IOrgConfig> = model<IOrgConfig>("OrgConfig", orgConfigSchema);

export default OrgConfigModel;
