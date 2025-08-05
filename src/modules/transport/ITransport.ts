import { Document, Types } from 'mongoose';

export interface ITransport extends Document {
    products: {
        product: Types.ObjectId;
        qty: number;
        soldQty: number;
        amount: number;
    }[];
    totalQty: number;
    totalAmount: number;
    deliveryMan: Types.ObjectId;
    route: Types.ObjectId;
    description?: string;
    remark?: string;
    status: Boolean;
    deleted?: Boolean;
    t1?: string;
    t2?: string;
    t3?: string;
    createdAt: Date;
    updatedAt: Date;
}