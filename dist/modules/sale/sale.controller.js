"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMonthlySalesByYear = exports.getAllSalesByDateRange = exports.getAllSalesByMonth = exports.getAllSalesByDay = exports.getAllSalesBySellerIdAndCustomerId = exports.getAllSalesBySellerId = exports.getAllBalanceDueByCustomerId = exports.getAllBalanceDueByDateRange = exports.getAllBalanceDue = exports.getAllSalesByCustomerId = exports.getAllSalesByProductId = exports.getOneSale = exports.getAllSales = exports.deleteOneSale = exports.updateSale = exports.createOneSale = void 0;
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const product_model_1 = __importDefault(require("../product/product.model"));
const sale_model_1 = __importDefault(require("./sale.model"));
const customer_model_1 = __importDefault(require("../customer/customer.model"));
const user_model_1 = __importDefault(require("../user/user.model"));
const transport_model_1 = __importDefault(require("../transport/transport.model"));
const date_fns_1 = require("date-fns");
const salePopulate = [
    {
        path: 'customer',
        select: '-createdAt -updatedAt',
        populate: [
            {
                path: 'route',
                select: '-createdAt -updatedAt'
            },
            {
                path: 'products',
                select: '-createdAt -updatedAt',
            },
        ]
    },
    {
        path: 'saleBy',
        select: 'name email phone avatar role',
    },
    {
        path: 'products.product',
        select: '-createdAt -updatedAt',
    },
    {
        path: 'returnProducts.product',
        select: '-createdAt -updatedAt',
    },
];
const saleAnalyticData = {
    model: sale_model_1.default,
    matchOptions: { $or: [{ deleted: false }, { deleted: undefined }] },
    dateOptions: 'createdAt',
    populateOptions: salePopulate
};
// Create sale
exports.createOneSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customer, products, returnProducts, remark, saleBy, receiveAmount, t1, t2, t3 } = req.body;
    const { transportId } = req.body;
    if (!customer || !products.length || !saleBy || !receiveAmount) {
        return next(new utils_1.ErrorHandler("Please provide customer, seller, receive amount and products!", 400));
    }
    await (0, utils_1.checkIfExists)(customer_model_1.default, customer, "Customer is not found!");
    await (0, utils_1.checkIfExists)(user_model_1.default, saleBy, "Seller is not found!");
    let transport;
    if (transportId) {
        transport = await (0, utils_1.checkIfExists)(transport_model_1.default, transportId, "Transport is not found!");
    }
    console.log("transport >>", transport);
    let totalAmount = 0;
    for (const i of products) {
        if (!i.product || !i.qty) {
            return next(new utils_1.ErrorHandler("Please provide product and quantity!", 400));
        }
        const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, i.product, `Product with id - ${i.product} is not found!`);
        const amount = foundProduct.price * i.qty;
        i.amount = amount;
        totalAmount += amount;
        if (transport && transport._id) {
            for (const transportProduct of transport.products) {
                if (foundProduct._id.toString() === transportProduct.product.toString()) {
                    transportProduct.soldQty += i.qty;
                    break;
                }
            }
            await transport.save();
        }
    }
    let balanceDue = 0;
    if (totalAmount > receiveAmount) {
        balanceDue = totalAmount - receiveAmount;
    }
    let totalReturnQty = 0;
    for (const i of returnProducts) {
        if (!i.product || !i.qty) {
            return next(new utils_1.ErrorHandler("Please provide return product and quantity!", 400));
        }
        const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, i.product, `Product with id - ${i.product} is not found!`);
        totalReturnQty += i.qty;
    }
    const sale = await sale_model_1.default.create({ customer, products, totalAmount, receiveAmount, balanceDue, returnProducts, totalReturnQty, remark, saleBy, t1, t2, t3 });
    res.status(201).json({
        success: true,
        sale,
    });
});
// Update sale
exports.updateSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { saleId } = req.params;
    const { remark, returnProducts, t1, t2, t3 } = req.body;
    const { updatedAmount } = req.body;
    const foundSale = await (0, utils_1.checkIfExists)(sale_model_1.default, saleId, "Sale is not found!");
    if (req.user?.role === 0 && req.user?._id.toString() !== foundSale.saleBy.toString()) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    if (returnProducts !== undefined && foundSale.returnProducts !== returnProducts) {
        let totalReturnQty = 0;
        for (const i of returnProducts) {
            if (!i.product || !i.qty) {
                return next(new utils_1.ErrorHandler("Please provide return product and quantity!", 400));
            }
            const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, i.product, `Product with id - ${i.product} is not found!`);
            totalReturnQty += i.qty;
        }
        foundSale.totalReturnQty = totalReturnQty;
        foundSale.returnProducts = returnProducts;
    }
    if (updatedAmount !== undefined && updatedAmount > 0) {
        foundSale.balanceDue = foundSale.balanceDue - updatedAmount;
    }
    if (remark)
        foundSale.remark = remark;
    if (t1)
        foundSale.t1 = t1;
    if (t2)
        foundSale.t2 = t2;
    if (t3)
        foundSale.t3 = t3;
    const updatedSale = await foundSale.save();
    res.status(200).json({
        success: true,
        updatedSale,
    });
});
// Delete one  sale
exports.deleteOneSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { saleId } = req.params;
    const foundSale = await (0, utils_1.checkIfExists)(sale_model_1.default, saleId, " sale is not found!");
    // await foundSale.deleteOne();
    foundSale.deleted = true;
    await foundSale.save();
    res.status(200).json({
        success: true,
        message: "Sale is deleted successfully!"
    });
});
// Get all  sales
exports.getAllSales = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const sales = await (0, utils_1.paginatedResults)(sale_model_1.default, { $or: [{ deleted: false }, { deleted: undefined }] }, salePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get one  sale 
exports.getOneSale = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { saleId } = req.params;
    const sale = await sale_model_1.default.findById(saleId)
        .populate(salePopulate);
    if (!sale || sale.deleted) {
        return next(new utils_1.ErrorHandler("Sale is not found!", 404));
    }
    if (req.user?.role === 0 && req.user?._id.toString() !== sale.saleBy.toString()) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    res.status(200).json({
        success: true,
        sale
    });
});
// Get all sales by productId
exports.getAllSalesByProductId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { productId } = req.params;
    await (0, utils_1.checkIfExists)(product_model_1.default, productId, "Product is not found!");
    const sales = await (0, utils_1.paginatedResults)(sale_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        products: {
            $elemMatch: { product: productId }
        }
    }, salePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get all sales by customerId
exports.getAllSalesByCustomerId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customerId } = req.params;
    await (0, utils_1.checkIfExists)(customer_model_1.default, customerId, "Customer is not found!");
    const sales = await (0, utils_1.paginatedResults)(sale_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        customer: customerId
    }, salePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get totalBalanceDue
exports.getAllBalanceDue = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const sales = await sale_model_1.default
        .find({
        $or: [{ deleted: false }, { deleted: undefined }],
        balanceDue: { $gt: 0 }
    })
        .populate(salePopulate)
        .sort({ createdAt: -1 })
        .exec();
    let totalBalanceDue = sales.length && sales.reduce((acc, sale) => acc + sale.balanceDue, 0);
    res.status(200).json({
        success: true,
        totalBalanceDue,
        sales,
    });
});
// Get all balancedue by date range
exports.getAllBalanceDueByDateRange = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    let filterBy = { ...saleAnalyticData, matchOptions: { $or: [{ deleted: false }, { deleted: undefined }], balanceDue: { $gt: 0 } } };
    const sales = await (0, utils_1.getDateRangeData)(filterBy)(req, res, next);
    let totalBalanceDue = sales.length && sales.reduce((acc, sale) => acc + sale.balanceDue, 0);
    res.status(200).json({
        success: true,
        totalBalanceDue,
        sales,
    });
});
// Get totalBalanceDue by customerId
exports.getAllBalanceDueByCustomerId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customerId } = req.params;
    if (req.user.role === 0 && req.user._id.toString() !== customerId) {
        return next(new utils_1.ErrorHandler("Not Allow!", 403));
    }
    await (0, utils_1.checkIfExists)(customer_model_1.default, customerId, "Customer is not found!");
    const sales = await sale_model_1.default
        .find({
        $or: [{ deleted: false }, { deleted: undefined }],
        customer: customerId,
        balanceDue: { $gt: 0 }
    })
        .populate(salePopulate)
        .sort({ createdAt: -1 })
        .exec();
    let totalBalanceDue = sales.length && sales.reduce((acc, sale) => acc + sale.balanceDue, 0);
    res.status(200).json({
        success: true,
        totalBalanceDue,
        sales,
    });
});
exports.getAllSalesBySellerId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { sellerId } = req.params;
    const saleBy = req.user;
    if (saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    await (0, utils_1.checkIfExists)(user_model_1.default, sellerId, "Seller is not found!");
    const sales = await (0, utils_1.paginatedResults)(sale_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        saleBy: sellerId
    }, salePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
exports.getAllSalesBySellerIdAndCustomerId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { sellerId, customerId } = req.params;
    const saleBy = req.user;
    if (saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
        return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
    }
    await (0, utils_1.checkIfExists)(user_model_1.default, sellerId, "Seller is not found!");
    await (0, utils_1.checkIfExists)(customer_model_1.default, customerId, "Customer is not found!");
    const sales = await (0, utils_1.paginatedResults)(sale_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        saleBy: sellerId,
        customer: customerId,
    }, salePopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get all  sales by day
exports.getAllSalesByDay = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    let filterBy = saleAnalyticData;
    const { sellerId } = req.query;
    const saleBy = req.user;
    if (sellerId) {
        if (saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
            return next(new utils_1.ErrorHandler(`You're not allowed to access this resource`, 403));
        }
        await (0, utils_1.checkIfExists)(user_model_1.default, sellerId, "Seller is not found!");
        filterBy = { ...saleAnalyticData, matchOptions: { $or: [{ deleted: false }, { deleted: undefined }], saleBy: sellerId } };
    }
    const sales = await (0, utils_1.getEachDayData)(filterBy)(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get All  sales By Month:
exports.getAllSalesByMonth = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const sales = await (0, utils_1.getEachMonthData)(saleAnalyticData)(req, res, next);
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get all  sales by date range
exports.getAllSalesByDateRange = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { select } = req.query;
    const { startDate, endDate } = req.params;
    const allDates = (0, date_fns_1.eachDayOfInterval)({
        start: (0, date_fns_1.parseISO)(startDate),
        end: (0, date_fns_1.parseISO)(endDate)
    }).map(date => (0, date_fns_1.format)(date, 'yyyy-MM-dd'));
    const sales = await (0, utils_1.getDateRangeData)(saleAnalyticData)(req, res, next);
    if (select === 'customers-and-products') {
        const productAggregation = {};
        const returnProductAggregation = {};
        sales.forEach(sale => {
            sale.products.forEach(productInfo => {
                const productId = productInfo.product._id.toString();
                if (!productAggregation[productId]) {
                    productAggregation[productId] = {
                        product: productInfo.product,
                        qty: 0,
                        amount: 0,
                    };
                }
                productAggregation[productId].qty += productInfo.qty;
                productAggregation[productId].amount += productInfo.amount;
            });
            sale.returnProducts.forEach(productInfo => {
                const productId = productInfo.product._id.toString();
                if (!returnProductAggregation[productId]) {
                    returnProductAggregation[productId] = {
                        product: productInfo.product,
                        qty: 0,
                    };
                }
                returnProductAggregation[productId].qty += productInfo.qty;
            });
        });
        const totalCustomers = new Set(sales.map(sale => sale.customer._id.toString())).size;
        const totalProductQty = Object.values(productAggregation).reduce((acc, p) => acc + p.qty, 0);
        const totalReturnProductQty = sales.reduce((acc, sale) => acc + sale.totalReturnQty, 0);
        const totalProductAmount = Object.values(productAggregation).reduce((acc, p) => acc + p.amount, 0);
        return res.status(200).json({
            success: true,
            totalCustomers,
            totalProductQty,
            totalReturnProductQty,
            totalProductAmount,
            products: Object.values(productAggregation),
            returnProducts: Object.values(returnProductAggregation),
        });
    }
    else if (select === 'sale-count') {
        const salesCountByDate = sales.reduce((acc, sale) => {
            const saleDate = (0, date_fns_1.format)(new Date(sale.createdAt), 'yyyy-MM-dd');
            acc[saleDate] = (acc[saleDate] || 0) + 1;
            return acc;
        }, {});
        const completeSalesCount = allDates.map(date => ({
            date,
            saleCount: salesCountByDate[date] || 0
        }));
        return res.status(200).json({
            success: true,
            data: completeSalesCount,
        });
    }
    res.status(200).json({
        success: true,
        sales,
    });
});
// Get total Sales for each month in a specific year only admin
exports.getMonthlySalesByYear = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const data = {
        model: sale_model_1.default,
        matchOptions: { $or: [{ deleted: false }, { deleted: undefined }] },
        dateOptions: 'createdAt',
        sumOptions: '$totalAmount'
    };
    const result = await (0, utils_1.getMonthlyData)(data)(req, res, next);
    res.status(200).json({
        success: true,
        monthlySales: result,
    });
});
//# sourceMappingURL=sale.controller.js.map