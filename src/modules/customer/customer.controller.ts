import { Request, Response, NextFunction } from 'express';
import { ICustomer } from './ICustomer';
import { IProduct } from '../product/IProduct';
import { IRoute } from '../route/IRoute';
import RouteModel from '../route/route.model';
import ProductModel from '../product/product.model';
import CustomerModel from './customer.model';
import { CatchAsyncError } from '../../middlewares';
import { ErrorHandler, paginatedResults, checkIfExists } from '../../utils';

const customerPopulate = [
    { path: "route"},
    { path: "products"}
];

// Create customer
export const createCustomer = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { route, products, name, phone, email, address, status, location, t1, t2, t3 } = req.body as Partial<ICustomer>;
        if ( !route || !name || !phone ) {
            return next(new ErrorHandler(
                "Please provide customer route, name and phone!", 
                400
            ));
        }
        if (products.length) {
            for (const productId of products) {          
                await checkIfExists<IProduct>(
                    ProductModel, 
                    productId, 
                    `Product with id - ${productId} is not found!`,
                );
            }
        }

        await checkIfExists<IRoute>(RouteModel, route, "Route is not found!");

        const customer = await CustomerModel.create(
            { route, products, name, phone, email, address, location, status, t1, t2, t3 }
        );

        res.status(201).json({
            success: true,
            customer
        });
    }
);

// Create many customers
export const createManyCustomers = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const customersArray = req.body as Partial<ICustomer>[];
        if (!Array.isArray(customersArray) || customersArray.length === 0) {
            return next(new ErrorHandler("Please provide an array of customers!", 400));
        }

        for (const i of customersArray) {
            if ( !i.route || !i.name || !i.phone) {
                return next(new ErrorHandler("Each customer must have customer route, name and phone!", 400));
            }
            await checkIfExists<IRoute>(RouteModel, i.route, `Route with id - ${i.route} is not found!`);

            if (i.products.length) {
                for (const productId of i.products) {          
                    await checkIfExists<IProduct>(
                        ProductModel, 
                        productId, 
                        `Product with id - ${productId} is not found!`,
                    );
                }
            }
        }

        const createdCustomers = await CustomerModel.insertMany(customersArray);

        res.status(201).json({
            success: true,
            customers: createdCustomers,
        });
    }
);

// Update customer 
export const updateCustomer = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customerId } = req.params;
        const { route, products, name, phone, email, address, location, t1, t2, t3 } = req.body as Partial<ICustomer>;

        const customer = await checkIfExists<ICustomer>(CustomerModel, customerId, "Customer is not found!");

        if(route && route !== customer.route) {
            const isRouteExist = await checkIfExists<IRoute>(RouteModel, route, "Route is not found!");
            if(isRouteExist) {
                customer.route = route
            }
        }

        if (products?.length && products !== customer.products) {
            for (const productId of products) {          
                await checkIfExists<IProduct>(
                    ProductModel, 
                    productId, 
                    `Product with id - ${productId} is not found!`,
                );
            }
            customer.products = products;
        }

        if (name) customer.name = name;
        if (phone) customer.phone = phone;
        if (email) customer.email = email;
        if (address) customer.address = address;
        if (location) customer.location = location;
        if (t1) customer.t1 = t1;
        if (t2) customer.t2 = t2;
        if (t3) customer.t3 = t3;

        const updatedCustomer = await customer.save();

        res.status(200).json({
            success: true,
            updatedCustomer,
        });
    }
);

// Update customer status
export const updateCustomerStatus = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customerId, status } = req.body as { customerId: string, status: number };
        if(!customerId || status === undefined) {
            return next(new ErrorHandler("Please enter customerId and status!", 400));
        }

        const customer = await checkIfExists<ICustomer>(CustomerModel, customerId, "Customer is not found!");

        customer.status = status;

        const updatedCustomer = await customer.save();

        res.status(200).json({
            success: true,
            updatedCustomer,
        });
    }
);

// Delete customer 
export const deleteCustomer = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customerId } = req.params;

        const customer = await checkIfExists<ICustomer>(CustomerModel, customerId, "Customer is not found!");

        customer.deleted = true;
        await customer.save();

        res.status(200).json({
            success: true,
            message: "Customer is deleted successfully!"
        });
    }
);

// Get all customers
export const getAllCustomers = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { status } = req.query; 
        let filterBy: any = { $or: [{ deleted: false}, { deleted: undefined }] };

        if(status) {
            filterBy = { ...filterBy, status: Number(status) }
        }

        const customers = await paginatedResults(
            CustomerModel,
            filterBy,
            customerPopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            customers,
        });
    }
);

// Get all customers with location
export const getAllCustomersByLocation = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { status, sameLocation } = req.query; 
        let filterBy: any = {
            $or: [{ deleted: false}, { deleted: undefined }]
        };

        if(status) {
            filterBy = { ...filterBy, status: Number(status) }
        }

        // Filter for customers with defined location (lat and lon are not empty strings)
        if (sameLocation !== 'none') {
            filterBy = {
                ...filterBy,
                "location.lat": { $ne: "" },
                "location.lon": { $ne: "" }
            };
        }

        const customersWithLocation = await CustomerModel
            .find(filterBy)
            .populate(customerPopulate)
            .exec();

        const locationGroups: Record<string, ICustomer[]> = {};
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

        let filteredCustomers: ICustomer[] | [];
        
        if (sameLocation === 'true') {
            // Customers with same location (more than one at the same coordinates)
            filteredCustomers = Object.values(locationGroups)
                .filter(group => group.length > 1)
                .flat();
        } else if (sameLocation === 'false') {
            // Customers with unique location
            filteredCustomers = Object.values(locationGroups)
                .filter(group => group.length === 1)
                .flat();
        } else if (sameLocation === 'none') {
            // Customers with empty or null location
            filteredCustomers = await CustomerModel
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
        } else {
            // All customers with a valid location
            filteredCustomers = customersWithLocation;
        }

        res.status(200).json({
            success: true,
            customers: filteredCustomers,
        });
    }
);


// Get all customers by route
export const getAllCustomersByRouteID = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { routeId } = req.params;
        const { status } = req.query; 
        let filterBy: any = {
            route: routeId,
            $or: [{ deleted: false}, { deleted: undefined }]
        };

        if(status) {
            filterBy = { ...filterBy, status: Number(status) }
        }

        await checkIfExists<IRoute>(RouteModel, routeId, "Route is not found!");

        const customers = await paginatedResults(
            CustomerModel,
            filterBy,
            customerPopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            customers,
        });
    }
);

// Get one customer 
export const getOneCustomer = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customerId } = req.params;

        const customer = await CustomerModel.findById(customerId)
        .populate(customerPopulate)
        if (!customer || customer.deleted) {
            return next(new ErrorHandler("Customer not found!", 404));
        }

        res.status(200).json({
            success: true,
            customer
        });
    }
);
