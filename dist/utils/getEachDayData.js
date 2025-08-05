"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEachDayData = getEachDayData;
function getEachDayData(data) {
    return async (req, res, next) => {
        const { model, matchOptions, dateOptions, populateOptions } = data;
        const { day } = req.params;
        const startOfDay = new Date(day);
        const endOfDay = new Date(day);
        endOfDay.setDate(endOfDay.getDate() + 1);
        try {
            const result = await model
                .find({
                [dateOptions]: { $gte: startOfDay, $lt: endOfDay },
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
//# sourceMappingURL=getEachDayData.js.map