import { NextFunction, Request, Response } from "express";
import { IAnalyticData } from "../types/IAnalyticData";
import ErrorHandler from "./ErrorHandler";

export function getDateRangeData(data: IAnalyticData){
    return async (req: Request, res: Response, next: NextFunction) => {
        const {model, matchOptions, dateOptions, populateOptions} = data;
        
        const { startDate, endDate } = req.params;
        if (!startDate || !endDate || new Date(startDate) > new Date(endDate)) {
            return next(new ErrorHandler("Invalid date range", 400));
        }

        const startOfRange = new Date(startDate);
        startOfRange.setHours(0, 0, 0, 0);
        const endOfRange = new Date(endDate);
        endOfRange.setHours(23, 59, 59, 999); 

        try {
            const result = await model
                .find({
                    [dateOptions]: { $gte: startOfRange, $lte: endOfRange },
                    ...matchOptions
                })
                .populate(populateOptions)
                .sort({ [dateOptions]: -1 });

            return result;
        } catch (e) {
            res.status(500).json({ message: e.message });
        }
    };
}
