"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const transport_controller_1 = require("./transport.controller");
const transportRouter = express_1.default.Router();
transportRouter.get('/get-all-transports', middlewares_1.isAuthenticated, transport_controller_1.getAllTransports);
transportRouter.get('/get-all-transports-by-productId/:productId', middlewares_1.isAuthenticated, transport_controller_1.getAllTransportsByProductId);
transportRouter.get('/get-all-transports-by-routeId/:routeId', middlewares_1.isAuthenticated, transport_controller_1.getAllTransportsByRouteId);
transportRouter.get('/get-all-transports-by-deliveryManId/:deliveryManId', middlewares_1.isAuthenticated, transport_controller_1.getAllTransportsByDeliveryManId);
transportRouter.get('/get-one-transport/:transportId', middlewares_1.isAuthenticated, transport_controller_1.getOneTransport);
transportRouter.get('/get-all-transports-by-day-and-deliveryManId/:day/:deliveryManId', middlewares_1.isAuthenticated, transport_controller_1.getAllTransportsByDayAndDeliveryManId);
transportRouter.get('/get-all-transports-by-day/:day', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.getAllTransportsByDay);
transportRouter.get('/get-all-transports-by-month/:month', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.getAllTransportsByMonth);
transportRouter.get('/get-all-transports-by-dateRange/:startDate/:endDate', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.getAllTransportsByDateRange);
transportRouter.get('/get-monthly-transports-by-year/:year', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.getMonthlyTransportsByYear);
transportRouter.post('/create-one-transport', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.createTransport);
transportRouter.post('/create-many-transports', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.createManyTransports);
transportRouter.put('/update-transport/:transportId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), transport_controller_1.updateTransport);
transportRouter.delete('/delete-one-transport/:transportId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), transport_controller_1.deleteOneTransport);
exports.default = transportRouter;
//# sourceMappingURL=transport.route.js.map