"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const retail_sale_controller_1 = require("./retail_sale.controller");
const retailSaleRouter = express_1.default.Router();
retailSaleRouter.get('/get-all-retail-sales', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), retail_sale_controller_1.getAllRetailSales);
retailSaleRouter.get('/get-all-retail-sales-by-productId/:productId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), retail_sale_controller_1.getAllRetailSalesByProductId);
retailSaleRouter.get('/get-all-retail-sales-by-sellerId/:sellerId', middlewares_1.isAuthenticated, retail_sale_controller_1.getAllRetailSalesBySellerId);
retailSaleRouter.get('/get-one-retail-sale/:retailSaleId', middlewares_1.isAuthenticated, retail_sale_controller_1.getOneRetailSale);
retailSaleRouter.get('/get-all-retail-sales-by-day/:day', middlewares_1.isAuthenticated, retail_sale_controller_1.getAllRetailSalesByDay);
retailSaleRouter.get('/get-all-retail-sales-by-month/:month', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), retail_sale_controller_1.getAllRetailSalesByMonth);
retailSaleRouter.get('/get-all-retail-sales-by-dateRange/:startDate/:endDate', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), retail_sale_controller_1.getAllRetailSalesByDateRange);
retailSaleRouter.get('/get-monthly-retail-sales-by-year/:year', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), retail_sale_controller_1.getMonthlyRetailSalesByYear);
retailSaleRouter.post('/create-one-retail-sale', middlewares_1.isAuthenticated, retail_sale_controller_1.createOneRetailSale);
retailSaleRouter.put('/update-retail-sale/:retailSaleId', middlewares_1.isAuthenticated, retail_sale_controller_1.updateRetailSale);
retailSaleRouter.delete('/delete-one-retail-sale/:retailSaleId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), retail_sale_controller_1.deleteOneRetailSale);
exports.default = retailSaleRouter;
//# sourceMappingURL=retail_sale.route.js.map