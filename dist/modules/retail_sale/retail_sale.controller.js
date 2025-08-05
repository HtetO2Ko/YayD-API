"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMonthlyRetailSalesByYear = exports.getAllRetailSalesByDateRange = exports.getAllRetailSalesByMonth = exports.getAllRetailSalesByDay = exports.getAllRetailSalesBySellerId = exports.getAllRetailSalesByProductId = exports.getOneRetailSale = exports.getAllRetailSales = exports.deleteOneRetailSale = exports.updateRetailSale = exports.createOneRetailSale = void 0;
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const product_model_1 = __importDefault(require("../product/product.model"));
const retail_sale_model_1 = __importDefault(require("./retail_sale.model"));
const transport_model_1 = __importDefault(require("../transport/transport.model"));
const user_model_1 = __importDefault(require("../user/user.model"));
const retailSalePopulate = [
    {
        path: 'products.product',
        select: '-createdAt -updatedAt',
    },
    {
        path: "saleBy",
        select: 'name email phone role avatar',
    }
];
const retailSaleAnalyticData = {
    model: retail_sale_model_1.default,
    matchOptions: { $or: [{ deleted: false }, { deleted: undefined }] },
    dateOptions: 'createdAt',
    populateOptions: retailSalePopulate
};
// Create retail sale
exports.createOneRetailSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { name, phone, email, address, products, saleBy, t1, t2, t3 } = req.body;
    const { transportId } = req.body;
    if (!name || !phone || !products.length || !saleBy) {
        return next(new utils_1.ErrorHandler("Please provide customer name, phone, seller and products!", 400));
    }
    await (0, utils_1.checkIfExists)(user_model_1.default, saleBy, "Seller is not found!");
    let transport;
    if (transportId) {
        transport = await (0, utils_1.checkIfExists)(transport_model_1.default, transportId, "Transport is not found!");
    }
    let totalAmount = 0;
    for (const i of products) {
        if (!i.product || !i.qty) {
            return next(new utils_1.ErrorHandler("Please provide product and quantity!", 400));
        }
        const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, i.product, `Product with id - ${i.product} is not found!`);
        const amount = (foundProduct.retailPrice > 0 ? foundProduct.retailPrice : foundProduct.price) * i.qty;
        i.amount = amount;
        totalAmount += amount;
        if (transport && transport._id) {
            for (const transportProduct of transport.products) {
                if (foundProduct._id.toString() === transportProduct.product.toString()) {
                    transportProduct.soldQty += i.qty;
                }
            }
            await transport.save();
        }
    }
    const retailSale = await retail_sale_model_1.default.create({ name, phone, email, address, products, saleBy, totalAmount, t1, t2, t3 });
    res.status(201).json({
        success: true,
        retailSale,
    });
});
// Update retail sale
exports.updateRetailSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { retailSaleId } = req.params;
    const { name, phone, email, address, t1, t2, t3 } = req.body;
    const foundRetailSale = await (0, utils_1.checkIfExists)(retail_sale_model_1.default, retailSaleId, "Retail sale is not found!");
    if (req.user?.role === 0 && req.user?._id.toString() !== foundRetailSale.saleBy.toString()) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    if (name)
        foundRetailSale.name = name;
    if (phone)
        foundRetailSale.phone = phone;
    if (email)
        foundRetailSale.email = email;
    if (address)
        foundRetailSale.address = address;
    if (t1)
        foundRetailSale.t1 = t1;
    if (t2)
        foundRetailSale.t2 = t2;
    if (t3)
        foundRetailSale.t3 = t3;
    const updatedRetailSale = await foundRetailSale.save();
    res.status(200).json({
        success: true,
        updatedRetailSale,
    });
});
// Delete one retail sale
exports.deleteOneRetailSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { retailSaleId } = req.params;
    const foundRetailSale = await (0, utils_1.checkIfExists)(retail_sale_model_1.default, retailSaleId, "Retail sale is not found!");
    // await foundRetailSale.deleteOne();
    foundRetailSale.deleted = true;
    await foundRetailSale.save();
    res.status(200).json({
        success: true,
        message: "Retail sale is deleted successfully!"
    });
});
// Get all retail sales
exports.getAllRetailSales = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const retailSales = await (0, utils_1.paginatedResults)(retail_sale_model_1.default, { $or: [{ deleted: false }, { deleted: undefined }] }, retailSalePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        retailSales,
    });
});
// Get one retail sale 
exports.getOneRetailSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { retailSaleId } = req.params;
    const retailSale = await retail_sale_model_1.default.findById(retailSaleId)
        .populate(retailSalePopulate);
    if (!retailSale || retailSale.deleted) {
        return next(new utils_1.ErrorHandler("Retail sale is not found!", 404));
    }
    if (req.user?.role === 0 && req.user?._id.toString() !== retailSale.saleBy.toString()) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    res.status(200).json({
        success: true,
        retailSale
    });
});
// Get all retail sales by productId
exports.getAllRetailSalesByProductId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { productId } = req.params;
    await (0, utils_1.checkIfExists)(product_model_1.default, productId, "Product is not found!");
    const retailSales = await (0, utils_1.paginatedResults)(retail_sale_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        products: {
            $elemMatch: { product: productId }
        }
    }, retailSalePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        retailSales,
    });
});
exports.getAllRetailSalesBySellerId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { sellerId } = req.params;
    await (0, utils_1.checkIfExists)(user_model_1.default, sellerId, "Seller is not found!");
    if (req.user?.role === 0 && req.user?._id.toString() !== sellerId) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    const retailSales = await (0, utils_1.paginatedResults)(retail_sale_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        saleBy: sellerId
    }, retailSalePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        retailSales,
    });
});
// Get all retail sales by day
exports.getAllRetailSalesByDay = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    let filterBy = retailSaleAnalyticData;
    const { sellerId } = req.query;
    const saleBy = req.user;
    if (sellerId) {
        if (saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
            return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
        }
        await (0, utils_1.checkIfExists)(user_model_1.default, sellerId, "Seller is not found!");
        filterBy = { ...retailSaleAnalyticData, matchOptions: { $or: [{ deleted: false }, { deleted: undefined }], saleBy: sellerId } };
    }
    const retailSales = await (0, utils_1.getEachDayData)(filterBy)(req, res, next);
    res.status(200).json({
        success: true,
        retailSales,
    });
});
// Get All retail sales By Month:
exports.getAllRetailSalesByMonth = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const retailSales = await (0, utils_1.getEachMonthData)(retailSaleAnalyticData)(req, res, next);
    res.status(200).json({
        success: true,
        retailSales,
    });
});
// Get all retail sales by date range
exports.getAllRetailSalesByDateRange = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const retailSales = await (0, utils_1.getDateRangeData)(retailSaleAnalyticData)(req, res, next);
    res.status(200).json({
        success: true,
        retailSales,
    });
});
// Get total retailSales for each month in a specific year only admin
exports.getMonthlyRetailSalesByYear = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const data = {
        model: retail_sale_model_1.default,
        matchOptions: { $or: [{ deleted: false }, { deleted: undefined }] },
        dateOptions: 'createdAt',
        sumOptions: '$totalAmount'
    };
    const result = await (0, utils_1.getMonthlyData)(data)(req, res, next);
    res.status(200).json({
        success: true,
        monthlyRetailSales: result,
    });
});
//# sourceMappingURL=retail_sale.controller.js.map