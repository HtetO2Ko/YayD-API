import { Model, PopulateOptions } from "mongoose";

export interface IAnalyticData {
    model: Model<any>; 
    matchOptions: any;
    dateOptions: string;
    populateOptions?: PopulateOptions | PopulateOptions[];
    sumOptions?: string;
}