import { Document, Types } from 'mongoose';

/**
status
1 = active
2 = inactive
**/

export interface ICustomer extends Document {
    route: Types.ObjectId;
    products: Types.ObjectId[];
    name: string;
    phone: string;
    email?: string;
    address?: string;
    location?: {
        lat: string,
        lon: string,
    };
    status: number;
    deleted?: boolean;
    t1?: string;
    t2?: string;
    t3?: string;
    createdAt: Date;
    updatedAt: Date;
}