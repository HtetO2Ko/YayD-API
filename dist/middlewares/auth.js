"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRoles = exports.isAuthenticated = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const catchAsyncErrors_1 = __importDefault(require("./catchAsyncErrors"));
const utils_1 = require("../utils");
const user_model_1 = __importDefault(require("../modules/user/user.model"));
// authenticated user
exports.isAuthenticated = (0, catchAsyncErrors_1.default)(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new utils_1.ErrorHandler("Please login to access this resource", 400));
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        return next(new utils_1.ErrorHandler("Please login to access this resource", 400));
    }
    const decoded = jsonwebtoken_1.default.verify(token, process.env.ACCESS_TOKEN || '');
    if (!decoded) {
        return next(new utils_1.ErrorHandler("Access token is not valid", 400));
    }
    const user = await user_model_1.default.findById(decoded.id);
    if (!user) {
        return next(new utils_1.ErrorHandler("Please login to access this resource", 400));
    }
    req.user = user;
    next();
});
const authorizeRoles = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user?.role || 0) && req.user?.role !== 100) {
            return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
//# sourceMappingURL=auth.js.map