"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
require("dotenv/config");
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = require("express-rate-limit");
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const xss_clean_1 = __importDefault(require("xss-clean"));
const db_1 = __importDefault(require("./config/db"));
const middlewares_1 = require("./middlewares");
// Routes
const user_route_1 = __importDefault(require("./modules/user/user.route"));
const product_route_1 = __importDefault(require("./modules/product/product.route"));
const route_route_1 = __importDefault(require("./modules/route/route.route"));
const customer_route_1 = __importDefault(require("./modules/customer/customer.route"));
const transport_route_1 = __importDefault(require("./modules/transport/transport.route"));
const retail_sale_route_1 = __importDefault(require("./modules/retail_sale/retail_sale.route"));
const sale_route_1 = __importDefault(require("./modules/sale/sale.route"));
const org_config_route_1 = __importDefault(require("./modules/org_config/org_config.route"));
const limiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
});
exports.app = (0, express_1.default)();
exports.app.use(express_1.default.json({ limit: "50mb" }));
exports.app.use((0, cors_1.default)({ origin: "*" }));
exports.app.use((0, express_mongo_sanitize_1.default)());
exports.app.use((0, xss_clean_1.default)());
exports.app.get("/yay-thant/", (req, res, next) => {
    res.status(200).json({
        success: true,
        message: "yay-thant api is working",
    });
});
exports.app.use("/yay-thant/v1", user_route_1.default, product_route_1.default, route_route_1.default, customer_route_1.default, transport_route_1.default, retail_sale_route_1.default, sale_route_1.default, org_config_route_1.default);
exports.app.get('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
});
const port = process.env.PORT || 5000;
const dbUrl = process.env.DB_URL || '';
exports.app.listen(3000, '192.168.1.9', () => {
    console.log(`Server is connected with port ${port}`);
    (0, db_1.default)(dbUrl);
});
exports.app.use(limiter);
exports.app.use(middlewares_1.ErrorMiddleware);
//# sourceMappingURL=index.js.map