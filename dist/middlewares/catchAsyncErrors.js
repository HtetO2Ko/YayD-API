"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const CatchAsyncError = (func) => {
    return (req, res, next) => {
        func(req, res, next).catch((err) => next(err));
    };
};
exports.default = CatchAsyncError;
//# sourceMappingURL=catchAsyncErrors.js.map