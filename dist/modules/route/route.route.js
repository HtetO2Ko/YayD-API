"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const route_controller_1 = require("./route.controller");
const routeRouter = express_1.default.Router();
routeRouter.get('/get-all-routes', middlewares_1.isAuthenticated, route_controller_1.getAllRoutes);
routeRouter.get('/get-one-route/:routeId', middlewares_1.isAuthenticated, route_controller_1.getOneRoute);
routeRouter.post('/create-route', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), route_controller_1.createRoute);
routeRouter.put('/update-route/:routeId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), route_controller_1.updateRoute);
routeRouter.delete('/delete-one-route/:routeId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), route_controller_1.deleteRoute);
exports.default = routeRouter;
//# sourceMappingURL=route.route.js.map