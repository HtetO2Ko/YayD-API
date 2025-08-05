"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const sale_controller_1 = require("./sale.controller");
const saleRouter = express_1.default.Router();
saleRouter.get('/get-all-sales', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllSales);
saleRouter.get('/get-all-sales-by-productId/:productId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllSalesByProductId);
saleRouter.get('/get-all-sales-by-customerId/:customerId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllSalesByCustomerId);
saleRouter.get('/get-all-balanceDue', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllBalanceDue);
saleRouter.get('/get-all-balanceDue-by-dateRange/:startDate/:endDate', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllBalanceDueByDateRange);
saleRouter.get('/get-all-balanceDue-by-customerId/:customerId', middlewares_1.isAuthenticated, sale_controller_1.getAllBalanceDueByCustomerId);
saleRouter.get('/get-all-sales-by-sellerId/:sellerId', middlewares_1.isAuthenticated, sale_controller_1.getAllSalesBySellerId);
saleRouter.get('/get-all-sales-by-sellerId-and-customerId/:sellerId/:customerId', middlewares_1.isAuthenticated, sale_controller_1.getAllSalesBySellerIdAndCustomerId);
saleRouter.get('/get-one-sale/:saleId', middlewares_1.isAuthenticated, sale_controller_1.getOneSale);
saleRouter.get('/get-all-sales-by-day/:day', middlewares_1.isAuthenticated, sale_controller_1.getAllSalesByDay);
saleRouter.get('/get-all-sales-by-month/:month', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllSalesByMonth);
saleRouter.get('/get-all-sales-by-dateRange/:startDate/:endDate', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getAllSalesByDateRange);
saleRouter.get('/get-monthly-sales-by-year/:year', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), sale_controller_1.getMonthlySalesByYear);
saleRouter.post('/create-one-sale', middlewares_1.isAuthenticated, sale_controller_1.createOneSale);
saleRouter.put('/update-sale/:saleId', middlewares_1.isAuthenticated, sale_controller_1.updateSale);
saleRouter.delete('/delete-one-sale/:saleId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), sale_controller_1.deleteOneSale);
exports.default = saleRouter;
//# sourceMappingURL=sale.route.js.map