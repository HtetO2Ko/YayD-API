import { Document } from 'mongoose';

export interface IRoute extends Document {
    title: string;
    description?: string;
    deleted?: boolean;
    t1?: string;
    t2?: string;
    t3?: string;
    createdAt: Date;
    updatedAt: Date;
}