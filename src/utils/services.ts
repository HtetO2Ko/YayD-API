import { PopulateOptions, Types } from "mongoose";
import ErrorHandler from "./ErrorHandler";

export const checkIfExists = async <T>(
    Model: any, 
    id: string | Types.ObjectId, 
    errorMessage: string,
    populateOptions?: PopulateOptions | PopulateOptions[],
): Promise<T> => {
    const record = await Model.findById(id).populate(populateOptions) as T | null;
    if (!record) {
        throw new ErrorHandler(errorMessage, 404);
    }
    return record;
};