"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const product_controller_1 = require("./product.controller");
const productRouter = express_1.default.Router();
productRouter.get('/get-all-products', middlewares_1.isAuthenticated, product_controller_1.getAllProducts);
productRouter.get('/get-one-product/:productId', middlewares_1.isAuthenticated, product_controller_1.getOneProduct);
productRouter.post('/create-one-product', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), product_controller_1.createOneProduct);
productRouter.post('/create-many-products', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), product_controller_1.createManyProducts);
productRouter.put('/update-product/:productId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), product_controller_1.updateProduct);
productRouter.delete('/delete-one-product/:productId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), product_controller_1.deleteOneProduct);
exports.default = productRouter;
//# sourceMappingURL=product.route.js.map