import { Document, Types } from 'mongoose';

export interface ISale extends Document {
    customer: Types.ObjectId;
    saleBy: Types.ObjectId;
    products: {
        product: Types.ObjectId;
        qty: number;
        amount: number;
    }[];
    totalAmount: number;
    receiveAmount: number;
    balanceDue: number;
    returnProducts?: {
        product: Types.ObjectId;
        qty: number;
    }[];
    totalReturnQty?: number;
    remark?: string;
    deleted?: boolean;
    t1?: string;
    t2?: string;
    t3?: string;
    createdAt: Date;
    updatedAt: Date;
}