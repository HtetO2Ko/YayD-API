"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const customer_controller_1 = require("./customer.controller");
const customerRouter = express_1.default.Router();
customerRouter.get('/get-all-customers', middlewares_1.isAuthenticated, customer_controller_1.getAllCustomers);
customerRouter.get('/get-all-customers-by-location', middlewares_1.isAuthenticated, customer_controller_1.getAllCustomersByLocation);
customerRouter.get('/get-all-customers-by-routeId/:routeId', middlewares_1.isAuthenticated, customer_controller_1.getAllCustomersByRouteID);
customerRouter.get('/get-one-customer/:customerId', middlewares_1.isAuthenticated, customer_controller_1.getOneCustomer);
customerRouter.post('/create-one-customer', middlewares_1.isAuthenticated, customer_controller_1.createCustomer);
customerRouter.post('/create-many-customers', middlewares_1.isAuthenticated, customer_controller_1.createManyCustomers);
customerRouter.put('/update-customer/:customerId', middlewares_1.isAuthenticated, customer_controller_1.updateCustomer);
customerRouter.put('/update-customer-status', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), customer_controller_1.updateCustomerStatus);
customerRouter.delete('/delete-one-customer/:customerId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), customer_controller_1.deleteCustomer);
exports.default = customerRouter;
//# sourceMappingURL=customer.route.js.map