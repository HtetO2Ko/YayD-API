import { Document } from 'mongoose';

export interface IProduct extends Document {
    title: string;
    description?: string;
    price: number;
    retailPrice: number;
    deliverable: boolean;
    collectable: boolean;
    images: string[];
    deleted?: boolean;
    t1?: string;
    t2?: string;
    t3?: string;
    createdAt: Date;
    updatedAt: Date;
}