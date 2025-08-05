"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDateRangeData = getDateRangeData;
const ErrorHandler_1 = __importDefault(require("./ErrorHandler"));
function getDateRangeData(data) {
    return async (req, res, next) => {
        const { model, matchOptions, dateOptions, populateOptions } = data;
        const { startDate, endDate } = req.params;
        if (!startDate || !endDate || new Date(startDate) > new Date(endDate)) {
            return next(new ErrorHandler_1.default("Invalid date range", 400));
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
        }
        catch (e) {
            res.status(500).json({ message: e.message });
        }
    };
}
//# sourceMappingURL=getDateRangeData.js.map