"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOneRoute = exports.getAllRoutes = exports.deleteRoute = exports.updateRoute = exports.createRoute = void 0;
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const route_model_1 = __importDefault(require("./route.model"));
// Create route
exports.createRoute = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { title, description, t1, t2, t3 } = req.body;
    if (!title) {
        return next(new utils_1.ErrorHandler("Please provide route title!", 400));
    }
    const route = await route_model_1.default.create({
        title,
        description,
        t1,
        t2,
        t3,
    });
    res.status(201).json({
        success: true,
        route
    });
});
// Update route
exports.updateRoute = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { routeId } = req.params;
    const { title, description, t1, t2, t3 } = req.body;
    const route = await (0, utils_1.checkIfExists)(route_model_1.default, routeId, "Route is not found!");
    if (title)
        route.title = title;
    if (description)
        route.description = description;
    if (t1)
        route.t1 = t1;
    if (t2)
        route.t2 = t2;
    if (t3)
        route.t3 = t3;
    const updatedRoute = await route.save();
    res.status(200).json({
        success: true,
        updatedRoute,
    });
});
// Delete route
exports.deleteRoute = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { routeId } = req.params;
    const route = await (0, utils_1.checkIfExists)(route_model_1.default, routeId, "Route is not found!");
    // await route.deleteOne();
    route.deleted = true;
    await route.save();
    res.status(200).json({
        success: true,
        message: "Route is deleted successfully!"
    });
});
// Get all routes
exports.getAllRoutes = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const routes = await route_model_1.default.find({ $or: [{ deleted: false }, { deleted: undefined }] }).sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        routes,
    });
});
// Get one route
exports.getOneRoute = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { routeId } = req.params;
    const route = await (0, utils_1.checkIfExists)(route_model_1.default, routeId, "Route is not found!");
    if (route.deleted) {
        return next(new utils_1.ErrorHandler("Route is not found!", 404));
    }
    res.status(200).json({
        success: true,
        route
    });
});
//# sourceMappingURL=route.controller.js.map