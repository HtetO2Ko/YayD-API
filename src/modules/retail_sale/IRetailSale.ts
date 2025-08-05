import { Document, Types } from 'mongoose';

export interface IRetailSale extends Document {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    products: {
        product: Types.ObjectId;
        qty: number;
        amount: number;
    }[];
    totalAmount: number;
    saleBy: Types.ObjectId;
    deleted?: boolean;
    t1?: string;
    t2?: string;
    t3?: string;
    createdAt: Date;
    updatedAt: Date;
}