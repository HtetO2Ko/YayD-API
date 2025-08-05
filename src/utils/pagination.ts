import { NextFunction, Request, Response } from "express";
import { FilterQuery, Model, SortOrder } from "mongoose";

export function paginatedResults<T>(
    model: Model<T>, 
    findOptions: FilterQuery<T> = {},
    populateOptions: any = null,  
    sortOptions: { [key: string]: SortOrder } = { createdAt: -1 }
){
    return async (req: Request, res: Response, next: NextFunction) => {
        const page = parseInt(req.query?.page as string || '1');
        const limit = parseInt(req.query?.limit as string || '5');
        const startIndex = (page - 1) * limit;

        const results: {totalPages: number, results: any} = {
            totalPages: 0,
            results: []
        };
        const totalItems = await model.countDocuments().exec();
        const totalPages = Math.ceil(totalItems / limit);
        results.totalPages = totalPages;
        try {
            results.results = await model
                .find(findOptions)
                .limit(limit)
                .skip(startIndex)
                .populate(populateOptions)
                .sort(sortOptions)
                .exec();
            return results; 
        } catch (e) {
            res.status(500).json({ message: e.message });
        }
    };
}
