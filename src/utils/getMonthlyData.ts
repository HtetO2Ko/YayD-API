import { NextFunction, Request, Response } from "express";
import { MONTHS } from "../config/constant";
import { IAnalyticData } from "../types/IAnalyticData";
import ErrorHandler from "./ErrorHandler";

export function getMonthlyData(data: IAnalyticData){
    return async (req: Request, res: Response, next: NextFunction) => {
        const {model, matchOptions, dateOptions, sumOptions} = data;
        const year = parseInt(req.params.year);

        if (isNaN(year)) {
            return next(new ErrorHandler("Invalid year", 400));
        }

        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year + 1, 0, 1);

        try {
            const monthlyData = await model.aggregate([
                {
                    $match: {
                        ...matchOptions,
                        [dateOptions]: { $gte: startOfYear, $lt: endOfYear }
                    }
                },
                {
                    $group: {
                        _id: { $month: `$${dateOptions}` },
                        total: { $sum: sumOptions }
                    }
                },
                {
                    $sort: { _id: 1 }
                }
            ]);

            // Create an array with 12 months and initialize amounts to zero
            const result = Array.from({ length: 12 }, (_, index) => {
                const month = MONTHS[index];
                const monthData = monthlyData.find(item => item._id === index + 1);
                return {
                    month,
                    total: monthData ? monthData.total : 0
                };
            });

            return result;
        } catch (e) {
            res.status(500).json({ message: e.message });
        }
    };
}
