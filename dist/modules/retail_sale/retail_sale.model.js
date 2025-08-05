"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const retailSaleSchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        required: [true, "Please enter the customer name!"],
    },
    phone: {
        type: String,
        required: [true, "Please enter the customer phone!"],
    },
    email: { type: String },
    address: { type: String },
    products: [{
            product: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "Product",
                required: [true, "Please enter the product!"],
            },
            qty: {
                type: Number,
                required: true
            },
            amount: {
                type: Number,
                default: 0,
            }
        }],
    totalAmount: {
        type: Number,
        default: 0,
    },
    saleBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Please enter the seller!"],
    },
    deleted: {
        type: Boolean,
        default: false,
    },
    t1: { type: String },
    t2: { type: String },
    t3: { type: String },
}, { timestamps: true });
const RetailSaleModel = (0, mongoose_1.model)("RetailSale", retailSaleSchema);
exports.default = RetailSaleModel;
//# sourceMappingURL=retail_sale.model.js.map