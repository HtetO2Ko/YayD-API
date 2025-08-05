"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMonthlyTransportsByYear = exports.getAllTransportsByDateRange = exports.getAllTransportsByMonth = exports.getAllTransportsByDay = exports.getAllTransportsByDayAndDeliveryManId = exports.getOneTransport = exports.getAllTransportsByRouteId = exports.getAllTransportsByDeliveryManId = exports.getAllTransportsByProductId = exports.getAllTransports = exports.deleteOneTransport = exports.updateTransport = exports.createManyTransports = exports.createTransport = void 0;
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const product_model_1 = __importDefault(require("../product/product.model"));
const user_model_1 = __importDefault(require("../user/user.model"));
const route_model_1 = __importDefault(require("../route/route.model"));
const transport_model_1 = __importDefault(require("./transport.model"));
const transportPopulate = [
    {
        path: 'products.product',
        // select: '-createdAt -updatedAt',
    },
    {
        path: 'deliveryMan',
    },
    {
        path: 'route',
        select: '-createdAt -updatedAt'
    },
];
const transportAnalyticData = {
    model: transport_model_1.default,
    matchOptions: { $or: [{ deleted: false }, { deleted: undefined }] },
    dateOptions: 'createdAt',
    populateOptions: transportPopulate
};
// Create transport
exports.createTransport = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { products, deliveryMan, route, description, remark, status, t1, t2, t3 } = req.body;
    if (!products.length || !deliveryMan || !route || status === undefined) {
        return next(new utils_1.ErrorHandler("Please provide products, delivery man, route and status!", 400));
    }
    await (0, utils_1.checkIfExists)(route_model_1.default, route, "Route is not found!");
    const foundDeliveryMan = await (0, utils_1.checkIfExists)(user_model_1.default, deliveryMan, "Delivery man is not found!");
    if (foundDeliveryMan.role !== 0) {
        return next(new utils_1.ErrorHandler("Invalid delivery man role!", 400));
    }
    let totalAmount = 0;
    let totalQty = 0;
    for (const i of products) {
        if (!i.product || !i.qty) {
            return next(new utils_1.ErrorHandler("Please provide product and quantity!", 400));
        }
        const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, i.product, `Product with id - ${i.product} is not found!`);
        const amount = foundProduct.price * i.qty;
        i.amount = amount;
        totalQty += i.qty;
        totalAmount += amount;
    }
    const transport = await transport_model_1.default.create({ products, deliveryMan, route, description, remark, totalAmount, totalQty, status, t1, t2, t3 });
    res.status(201).json({
        success: true,
        transport,
    });
});
// Create many transports
exports.createManyTransports = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const transportsArray = req.body;
    if (!Array.isArray(transportsArray) || transportsArray.length === 0) {
        return next(new utils_1.ErrorHandler("Please provide an array of transports!", 400));
    }
    for (const i of transportsArray) {
        if (!i.products.length || !i.deliveryMan || !i.route || i.status === undefined) {
            return next(new utils_1.ErrorHandler("Please provide products, delivery man, route and status!", 400));
        }
        await (0, utils_1.checkIfExists)(route_model_1.default, i.route, `Route with id - ${i.route} is not found!`);
        const foundDeliveryMan = await (0, utils_1.checkIfExists)(user_model_1.default, i.deliveryMan, `Delivery man with id - ${i.deliveryMan} is not found!`);
        if (foundDeliveryMan.role !== 0) {
            return next(new utils_1.ErrorHandler("Invalid delivery man role!", 400));
        }
        let totalAmount = 0;
        let totalQty = 0;
        for (const j of i.products) {
            if (!j.product || !j.qty) {
                return next(new utils_1.ErrorHandler("Please provide product and quantity!", 400));
            }
            const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, j.product, `Product with id - ${j.product} is not found!`);
            const amount = foundProduct.price * j.qty;
            j.amount = amount;
            totalQty += j.qty;
            totalAmount += amount;
        }
        i.totalAmount = totalAmount;
        i.totalQty = totalQty;
    }
    const createdTransports = await transport_model_1.default.insertMany(transportsArray);
    res.status(201).json({
        success: true,
        transports: createdTransports,
    });
});
// Update transport
exports.updateTransport = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { transportId } = req.params;
    const { products, deliveryMan, route, description, remark, status, t1, t2, t3 } = req.body;
    const foundTransport = await (0, utils_1.checkIfExists)(transport_model_1.default, transportId, "Transport is not found!");
    if (products && products !== foundTransport.products) {
        let totalAmount = 0;
        let totalQty = 0;
        for (const i of products) {
            if (!i.product || !i.qty) {
                return next(new utils_1.ErrorHandler("Please provide product and quantity!", 400));
            }
            const foundProduct = await (0, utils_1.checkIfExists)(product_model_1.default, i.product, `Product with id - ${i.product} is not found!`);
            const amount = foundProduct.price * i.qty;
            i.amount = amount;
            totalQty += i.qty;
            totalAmount += amount;
        }
        foundTransport.totalAmount = totalAmount;
        foundTransport.totalQty = totalQty;
        foundTransport.products = products;
    }
    if (deliveryMan && deliveryMan !== foundTransport.deliveryMan) {
        const foundDeliveryMan = await (0, utils_1.checkIfExists)(user_model_1.default, deliveryMan, "Delivery man is not found!");
        if (foundDeliveryMan && foundDeliveryMan.role === 0) {
            foundTransport.deliveryMan = deliveryMan;
        }
        else {
            return next(new utils_1.ErrorHandler("Invalid delivery man role!", 400));
        }
    }
    if (route && route !== foundTransport.route) {
        const foundRoute = await (0, utils_1.checkIfExists)(route_model_1.default, route, "Route is not found!");
        if (foundRoute) {
            foundTransport.route = route;
        }
    }
    if (description)
        foundTransport.description = description;
    if (remark)
        foundTransport.remark = remark;
    if (status && status !== foundTransport.status)
        foundTransport.status = status;
    if (t1)
        foundTransport.t1 = t1;
    if (t2)
        foundTransport.t2 = t2;
    if (t3)
        foundTransport.t3 = t3;
    const updatedTransport = await foundTransport.save();
    res.status(200).json({
        success: true,
        updatedTransport,
    });
});
// Delete one transport
exports.deleteOneTransport = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { transportId } = req.params;
    const foundTransport = await (0, utils_1.checkIfExists)(transport_model_1.default, transportId, "Transport is not found!");
    // await foundTransport.deleteOne();
    foundTransport.deleted = true;
    await foundTransport.save();
    res.status(200).json({
        success: true,
        message: "Transport is deleted successfully!"
    });
});
// Get all transports
exports.getAllTransports = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { select } = req.query;
    const transports = await (0, utils_1.paginatedResults)(transport_model_1.default, { $or: [{ deleted: false }, { deleted: undefined }] }, transportPopulate, { createdAt: -1 })(req, res, next);
    if (select === 'deliveryMan') {
        const deliveryMan = transports.results?.length
            ? Array.from(new Set(transports.results.map((transport) => transport?.deliveryMan)))
            : [];
        return res.status(200).json({
            success: true,
            totalCount: deliveryMan.length,
            deliveryMan,
        });
    }
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get all transports by productId
exports.getAllTransportsByProductId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { productId } = req.params;
    await (0, utils_1.checkIfExists)(product_model_1.default, productId, "Product is not found!");
    const transports = await (0, utils_1.paginatedResults)(transport_model_1.default, {
        $or: [{ deleted: false }, { deleted: undefined }],
        products: {
            $elemMatch: { product: productId }
        }
    }, transportPopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get all transports by deliveryManId
exports.getAllTransportsByDeliveryManId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { deliveryManId } = req.params;
    const foundDeliveryMan = await (0, utils_1.checkIfExists)(user_model_1.default, deliveryManId, "Delivery man is not found!");
    if (foundDeliveryMan.role !== 0) {
        return next(new utils_1.ErrorHandler("Invalid delivery man role!", 400));
    }
    const transports = await (0, utils_1.paginatedResults)(transport_model_1.default, { $or: [{ deleted: false }, { deleted: undefined }], deliveryMan: deliveryManId }, transportPopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get all transports by routeId
exports.getAllTransportsByRouteId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { routeId } = req.params;
    await (0, utils_1.checkIfExists)(route_model_1.default, routeId, "Route is not found!");
    const transports = await (0, utils_1.paginatedResults)(transport_model_1.default, { $or: [{ deleted: false }, { deleted: undefined }], route: routeId }, transportPopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get one transport 
exports.getOneTransport = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { transportId } = req.params;
    const transport = await transport_model_1.default.findById(transportId)
        .populate(transportPopulate);
    if (!transport || transport.deleted) {
        return next(new utils_1.ErrorHandler("Transport not found!", 404));
    }
    res.status(200).json({
        success: true,
        transport
    });
});
// Get all transports by day and deliveryManId
exports.getAllTransportsByDayAndDeliveryManId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { deliveryManId } = req.params;
    const { select } = req.query;
    const transports = await (0, utils_1.getEachDayData)({
        model: transport_model_1.default,
        matchOptions: { $or: [{ deleted: false }, { deleted: undefined }], deliveryMan: deliveryManId },
        dateOptions: 'createdAt',
        populateOptions: transportPopulate
    })(req, res, next);
    if (select === "products") {
        const allProducts = transports?.length && transports.flatMap((transport) => transport.products.map((p) => p.product));
        const uniqueProducts = allProducts?.length
            ? Array.from(new Map(allProducts.map(p => [p._id, p])).values())
            : [];
        return res.status(200).json({
            success: true,
            products: uniqueProducts,
        });
    }
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get all transports by day
exports.getAllTransportsByDay = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { select } = req.query;
    const transports = await (0, utils_1.getEachDayData)(transportAnalyticData)(req, res, next);
    if (select === 'deliveryMan') {
        const deliveryMan = transports?.length
            ? Array.from(new Set(transports.map((transport) => transport?.deliveryMan)))
            : [];
        return res.status(200).json({
            success: true,
            totalCount: deliveryMan?.length || 0,
            deliveryMan,
        });
    }
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get All transports By Month:
exports.getAllTransportsByMonth = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { select } = req.query;
    const transports = await (0, utils_1.getEachMonthData)(transportAnalyticData)(req, res, next);
    if (select === 'deliveryMan') {
        const deliveryMan = transports?.length
            ? Array.from(new Set(transports.map((transport) => transport?.deliveryMan)))
            : [];
        return res.status(200).json({
            success: true,
            totalCount: deliveryMan?.length || 0,
            deliveryMan,
        });
    }
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get all transports by date range
exports.getAllTransportsByDateRange = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { select } = req.query;
    const transports = await (0, utils_1.getDateRangeData)(transportAnalyticData)(req, res, next);
    if (select === 'deliveryMan') {
        const deliveryMan = transports?.length
            ? Array.from(new Set(transports.map((transport) => transport?.deliveryMan)))
            : [];
        return res.status(200).json({
            success: true,
            totalCount: deliveryMan?.length || 0,
            deliveryMan,
        });
    }
    res.status(200).json({
        success: true,
        transports,
    });
});
// Get total transports for each month in a specific year only admin
exports.getMonthlyTransportsByYear = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const data = {
        model: transport_model_1.default,
        matchOptions: { $or: [{ deleted: false }, { deleted: undefined }] },
        dateOptions: 'createdAt',
        sumOptions: '$totalAmount'
    };
    const result = await (0, utils_1.getMonthlyData)(data)(req, res, next);
    res.status(200).json({
        success: true,
        monthlyTransports: result,
    });
});
//# sourceMappingURL=transport.controller.js.map