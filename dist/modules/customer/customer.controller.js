"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOneCustomer = exports.getAllCustomersByRouteID = exports.getAllCustomersByLocation = exports.getAllCustomers = exports.deleteCustomer = exports.updateCustomerStatus = exports.updateCustomer = exports.createManyCustomers = exports.createCustomer = void 0;
const route_model_1 = __importDefault(require("../route/route.model"));
const product_model_1 = __importDefault(require("../product/product.model"));
const customer_model_1 = __importDefault(require("./customer.model"));
const middlewares_1 = require("../../middlewares");
const utils_1 = require("../../utils");
const customerPopulate = [
    { path: "route" },
    { path: "products" }
];
// Create customer
exports.createCustomer = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { route, products, name, phone, email, address, status, location, t1, t2, t3 } = req.body;
    if (!route || !name || !phone) {
        return next(new utils_1.ErrorHandler("Please provide customer route, name and phone!", 400));
    }
    if (products.length) {
        for (const productId of products) {
            await (0, utils_1.checkIfExists)(product_model_1.default, productId, `Product with id - ${productId} is not found!`);
        }
    }
    await (0, utils_1.checkIfExists)(route_model_1.default, route, "Route is not found!");
    const customer = await customer_model_1.default.create({ route, products, name, phone, email, address, location, status, t1, t2, t3 });
    res.status(201).json({
        success: true,
        customer
    });
});
// Create many customers
exports.createManyCustomers = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const customersArray = req.body;
    if (!Array.isArray(customersArray) || customersArray.length === 0) {
        return next(new utils_1.ErrorHandler("Please provide an array of customers!", 400));
    }
    for (const i of customersArray) {
        if (!i.route || !i.name || !i.phone) {
            return next(new utils_1.ErrorHandler("Each customer must have customer route, name and phone!", 400));
        }
        await (0, utils_1.checkIfExists)(route_model_1.default, i.route, `Route with id - ${i.route} is not found!`);
        if (i.products.length) {
            for (const productId of i.products) {
                await (0, utils_1.checkIfExists)(product_model_1.default, productId, `Product with id - ${productId} is not found!`);
            }
        }
    }
    const createdCustomers = await customer_model_1.default.insertMany(customersArray);
    res.status(201).json({
        success: true,
        customers: createdCustomers,
    });
});
// Update customer 
exports.updateCustomer = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customerId } = req.params;
    const { route, products, name, phone, email, address, location, t1, t2, t3 } = req.body;
    const customer = await (0, utils_1.checkIfExists)(customer_model_1.default, customerId, "Customer is not found!");
    if (route && route !== customer.route) {
        const isRouteExist = await (0, utils_1.checkIfExists)(route_model_1.default, route, "Route is not found!");
        if (isRouteExist) {
            customer.route = route;
        }
    }
    if (products?.length && products !== customer.products) {
        for (const productId of products) {
            await (0, utils_1.checkIfExists)(product_model_1.default, productId, `Product with id - ${productId} is not found!`);
        }
        customer.products = products;
    }
    if (name)
        customer.name = name;
    if (phone)
        customer.phone = phone;
    if (email)
        customer.email = email;
    if (address)
        customer.address = address;
    if (location)
        customer.location = location;
    if (t1)
        customer.t1 = t1;
    if (t2)
        customer.t2 = t2;
    if (t3)
        customer.t3 = t3;
    const updatedCustomer = await customer.save();
    res.status(200).json({
        success: true,
        updatedCustomer,
    });
});
// Update customer status
exports.updateCustomerStatus = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customerId, status } = req.body;
    if (!customerId || status === undefined) {
        return next(new utils_1.ErrorHandler("Please enter customerId and status!", 400));
    }
    const customer = await (0, utils_1.checkIfExists)(customer_model_1.default, customerId, "Customer is not found!");
    customer.status = status;
    const updatedCustomer = await customer.save();
    res.status(200).json({
        success: true,
        updatedCustomer,
    });
});
// Delete customer 
exports.deleteCustomer = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customerId } = req.params;
    const customer = await (0, utils_1.checkIfExists)(customer_model_1.default, customerId, "Customer is not found!");
    customer.deleted = true;
    await customer.save();
    res.status(200).json({
        success: true,
        message: "Customer is deleted successfully!"
    });
});
// Get all customers
exports.getAllCustomers = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { status } = req.query;
    let filterBy = { $or: [{ deleted: false }, { deleted: undefined }] };
    if (status) {
        filterBy = { ...filterBy, status: Number(status) };
    }
    const customers = await (0, utils_1.paginatedResults)(customer_model_1.default, filterBy, customerPopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        customers,
    });
});
// Get all customers with location
exports.getAllCustomersByLocation = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { status, sameLocation } = req.query;
    let filterBy = {
        $or: [{ deleted: false }, { deleted: undefined }]
    };
    if (status) {
        filterBy = { ...filterBy, status: Number(status) };
    }
    // Filter for customers with defined location (lat and lon are not empty strings)
    if (sameLocation !== 'none') {
        filterBy = {
            ...filterBy,
            "location.lat": { $ne: "" },
            "location.lon": { $ne: "" }
        };
    }
    const customersWithLocation = await customer_model_1.default
        .find(filterBy)
        .populate(customerPopulate)
        .exec();
    const locationGroups = {};
    customersWithLocation.forEach(customer => {
        const { lat, lon } = customer.location || {};
        if (lat && lon) {
            const locationKey = `${lat}-${lon}`;
            if (!locationGroups[locationKey]) {
                locationGroups[locationKey] = [];
            }
            locationGroups[locationKey].push(customer);
        }
    });
    let filteredCustomers;
    if (sameLocation === 'true') {
        // Customers with same location (more than one at the same coordinates)
        filteredCustomers = Object.values(locationGroups)
            .filter(group => group.length > 1)
            .flat();
    }
    else if (sameLocation === 'false') {
        // Customers with unique location
        filteredCustomers = Object.values(locationGroups)
            .filter(group => group.length === 1)
            .flat();
    }
    else if (sameLocation === 'none') {
        // Customers with empty or null location
        filteredCustomers = await customer_model_1.default
            .find({
            ...filterBy,
            $or: [
                { "location.lat": "" },
                { "location.lon": "" },
                { "location.lat": null },
                { "location.lon": null }
            ]
        })
            .populate(customerPopulate)
            .exec();
    }
    else {
        // All customers with a valid location
        filteredCustomers = customersWithLocation;
    }
    res.status(200).json({
        success: true,
        customers: filteredCustomers,
    });
});
// Get all customers by route
exports.getAllCustomersByRouteID = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { routeId } = req.params;
    const { status } = req.query;
    let filterBy = {
        route: routeId,
        $or: [{ deleted: false }, { deleted: undefined }]
    };
    if (status) {
        filterBy = { ...filterBy, status: Number(status) };
    }
    await (0, utils_1.checkIfExists)(route_model_1.default, routeId, "Route is not found!");
    const customers = await (0, utils_1.paginatedResults)(customer_model_1.default, filterBy, customerPopulate, { createdAt: -1 })(req, res, next);
    res.status(200).json({
        success: true,
        customers,
    });
});
// Get one customer 
exports.getOneCustomer = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { customerId } = req.params;
    const customer = await customer_model_1.default.findById(customerId)
        .populate(customerPopulate);
    if (!customer || customer.deleted) {
        return next(new utils_1.ErrorHandler("Customer not found!", 404));
    }
    res.status(200).json({
        success: true,
        customer
    });
});
//# sourceMappingURL=customer.controller.js.map