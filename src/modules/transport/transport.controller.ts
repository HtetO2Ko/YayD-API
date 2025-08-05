import { Request, Response, NextFunction } from 'express';
import { ErrorHandler, paginatedResults, checkIfExists, getEachDayData, getEachMonthData, getDateRangeData, getMonthlyData } from '../../utils';
import { CatchAsyncError } from '../../middlewares';
import ProductModel from '../product/product.model';
import UserModel from '../user/user.model';
import RouteModel from '../route/route.model';
import TransportModel from './transport.model';
import { ITransport } from './ITransport';
import { IProduct } from '../product/IProduct';
import { IUser } from '../user/IUser';
import { IRoute } from '../route/IRoute';
import { IAnalyticData } from '../../types/IAnalyticData';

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

const transportAnalyticData: IAnalyticData = {
    model: TransportModel,
    matchOptions: { $or: [{ deleted: false}, { deleted: undefined }] },
    dateOptions: 'createdAt',
    populateOptions: transportPopulate
}

// Create transport
export const createTransport = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { products, deliveryMan, route, description, remark, status, t1, t2, t3 } = req.body as Partial<ITransport>;
        if (!products.length || !deliveryMan || !route || status === undefined) {
            return next(new ErrorHandler("Please provide products, delivery man, route and status!", 400));
        }

        await checkIfExists<IRoute>(RouteModel, route, "Route is not found!");

        const foundDeliveryMan = await checkIfExists<IUser>(UserModel, deliveryMan, "Delivery man is not found!");
        if (foundDeliveryMan.role !== 0) {
            return next(new ErrorHandler("Invalid delivery man role!", 400));
        }

        let totalAmount: number = 0;
        let totalQty: number = 0;
        for (const i of products) {
            if (!i.product || !i.qty) {
                return next(new ErrorHandler("Please provide product and quantity!", 400));
            }
            
            const foundProduct = await checkIfExists<IProduct>(
                ProductModel, 
                i.product, 
                `Product with id - ${i.product} is not found!`,
            );
            const amount = foundProduct.price * i.qty;
            i.amount = amount;
            totalQty += i.qty;
            totalAmount += amount;
        }

        const transport = await TransportModel.create(
            { products, deliveryMan, route, description, remark, totalAmount, totalQty, status, t1, t2, t3}
        );

        res.status(201).json({
            success: true,
            transport,
        });
    }
);


// Create many transports
export const createManyTransports = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const transportsArray = req.body as Partial<ITransport>[];
        if (!Array.isArray(transportsArray) || transportsArray.length === 0) {
            return next(new ErrorHandler("Please provide an array of transports!", 400));
        }

        for (const i of transportsArray) {
            if (!i.products.length || !i.deliveryMan || !i.route || i.status === undefined) {
                return next(new ErrorHandler("Please provide products, delivery man, route and status!", 400));
            }
            
            await checkIfExists<IRoute>(RouteModel, i.route, `Route with id - ${i.route} is not found!`);

            const foundDeliveryMan = await checkIfExists<IUser>(UserModel, i.deliveryMan, `Delivery man with id - ${i.deliveryMan} is not found!`);
            if (foundDeliveryMan.role !== 0) {
                return next(new ErrorHandler("Invalid delivery man role!", 400));
            }

            let totalAmount: number = 0;
            let totalQty: number = 0;
            for (const j of i.products) {
                if (!j.product || !j.qty) {
                    return next(new ErrorHandler("Please provide product and quantity!", 400));
                }
                
                const foundProduct = await checkIfExists<IProduct>(
                    ProductModel, 
                    j.product, 
                    `Product with id - ${j.product} is not found!`,
                );
                const amount = foundProduct.price * j.qty;
                j.amount = amount;
                totalQty += j.qty;
                totalAmount += amount;
            }
            i.totalAmount = totalAmount;
            i.totalQty = totalQty;
        }

        const createdTransports = await TransportModel.insertMany(transportsArray);

        res.status(201).json({
            success: true,
            transports: createdTransports,
        });
    }
);

// Update transport
export const updateTransport = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { transportId } = req.params;
        const { products, deliveryMan, route, description, remark, status, t1, t2, t3 } = req.body as Partial<ITransport>;

        const foundTransport = await checkIfExists<ITransport>(TransportModel, transportId, "Transport is not found!");

        if(products && products !== foundTransport.products) {
            let totalAmount: number = 0;
            let totalQty: number = 0;
            for (const i of products) {
                if (!i.product || !i.qty) {
                    return next(new ErrorHandler("Please provide product and quantity!", 400));
                }
                
                const foundProduct = await checkIfExists<IProduct>(
                    ProductModel, 
                    i.product, 
                    `Product with id - ${i.product} is not found!`,
                );
                const amount = foundProduct.price * i.qty;
                i.amount = amount;
                totalQty += i.qty;
                totalAmount += amount;
            }
            foundTransport.totalAmount = totalAmount;
            foundTransport.totalQty = totalQty;
            foundTransport.products = products;
        }

        if(deliveryMan && deliveryMan !== foundTransport.deliveryMan) {
            const foundDeliveryMan = await checkIfExists<IUser>(UserModel, deliveryMan, "Delivery man is not found!");
            if(foundDeliveryMan && foundDeliveryMan.role === 0) {
                foundTransport.deliveryMan = deliveryMan
            } else {
                return next(new ErrorHandler("Invalid delivery man role!", 400));
            }
        }

        if(route && route !== foundTransport.route) {
            const foundRoute = await checkIfExists<IRoute>(RouteModel, route, "Route is not found!");
            if(foundRoute) {
                foundTransport.route = route
            }
        }

        if (description) foundTransport.description = description;
        if (remark) foundTransport.remark = remark;
        if (status && status !== foundTransport.status) foundTransport.status = status;
        if (t1) foundTransport.t1 = t1;
        if (t2) foundTransport.t2 = t2;
        if (t3) foundTransport.t3 = t3;

        const updatedTransport = await foundTransport.save();

        res.status(200).json({
            success: true,
            updatedTransport,
        });
    }
);

// Delete one transport
export const deleteOneTransport = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { transportId } = req.params;

        const foundTransport = await checkIfExists<ITransport>(TransportModel, transportId, "Transport is not found!");

        // await foundTransport.deleteOne();
        foundTransport.deleted = true;
        await foundTransport.save();

        res.status(200).json({
            success: true,
            message: "Transport is deleted successfully!"
        });
    }
);


// Get all transports
export const getAllTransports = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { select } = req.query;
        const transports = await paginatedResults(
            TransportModel,
            { $or: [{ deleted: false}, { deleted: undefined }] },
            transportPopulate,
            { createdAt: -1 }
        )(req, res, next);

        if (select === 'deliveryMan') {
            const deliveryMan = transports.results?.length 
                ? Array.from(
                    new Set(
                        transports.results.map(
                            (transport: ITransport) => transport?.deliveryMan
                        )
                    )
                )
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
    }
);

// Get all transports by productId
export const getAllTransportsByProductId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { productId } = req.params;
        await checkIfExists<IProduct>(ProductModel, productId, "Product is not found!");

        const transports = await paginatedResults(
            TransportModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                products: { 
                    $elemMatch: { product: productId } 
                }
            },
            transportPopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            transports,
        });
    }
);

// Get all transports by deliveryManId
export const getAllTransportsByDeliveryManId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { deliveryManId } = req.params;
        const foundDeliveryMan = await checkIfExists<IUser>(UserModel, deliveryManId, "Delivery man is not found!");
        if(foundDeliveryMan.role !== 0) {
            return next(new ErrorHandler("Invalid delivery man role!", 400));
        }
        const transports = await paginatedResults(
            TransportModel,
            { $or: [{ deleted: false}, { deleted: undefined }], deliveryMan: deliveryManId },
            transportPopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            transports,
        });
    }
);

// Get all transports by routeId
export const getAllTransportsByRouteId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { routeId } = req.params;
        await checkIfExists<IRoute>(RouteModel, routeId, "Route is not found!");

        const transports = await paginatedResults(
            TransportModel,
            { $or: [{ deleted: false}, { deleted: undefined }], route: routeId },
            transportPopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            transports,
        });
    }
);

// Get one transport 
export const getOneTransport = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { transportId } = req.params;

        const transport = await TransportModel.findById(transportId)
        .populate(transportPopulate)
        if (!transport || transport.deleted) {
            return next(new ErrorHandler("Transport not found!", 404));
        }

        res.status(200).json({
            success: true,
            transport
        });
    }
);

// Get all transports by day and deliveryManId
export const getAllTransportsByDayAndDeliveryManId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { deliveryManId } = req.params;
        const { select } = req.query;
        const transports = await getEachDayData({
            model: TransportModel,
            matchOptions: { $or: [{ deleted: false}, { deleted: undefined }], deliveryMan: deliveryManId},
            dateOptions: 'createdAt',
            populateOptions: transportPopulate
        })(req, res, next);

        if (select === "products") {
            const allProducts = transports?.length && transports.flatMap((transport: ITransport) => transport.products.map((p: any) => p.product));
            const uniqueProducts = allProducts?.length 
                ?   Array.from(new Map(allProducts.map(p => [p._id, p])).values())
                :   [];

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
export const getAllTransportsByDay = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { select } = req.query;
        const transports = await getEachDayData(transportAnalyticData)(req, res, next);

        if(select === 'deliveryMan') {
            const deliveryMan = transports?.length 
                ? Array.from(
                    new Set(
                        transports.map(
                            (transport: ITransport) => transport?.deliveryMan
                        )
                    )
                )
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
export const getAllTransportsByMonth = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { select } = req.query;
        const transports = await getEachMonthData(transportAnalyticData)(req, res, next);

        if(select === 'deliveryMan') {
            const deliveryMan = transports?.length 
                ? Array.from(
                    new Set(
                        transports.map(
                            (transport: ITransport) => transport?.deliveryMan
                        )
                    )
                )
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
export const getAllTransportsByDateRange = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {  
        const { select } = req.query;
        const transports = await getDateRangeData(transportAnalyticData)(req, res, next) as ITransport[];

        if(select === 'deliveryMan') {
            const deliveryMan = transports?.length 
                ? Array.from(
                    new Set(
                        transports.map(
                            (transport: ITransport) => transport?.deliveryMan
                        )
                    )
                )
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
export const getMonthlyTransportsByYear = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const data: IAnalyticData = {
            model: TransportModel, 
            matchOptions: { $or: [{ deleted: false}, { deleted: undefined }] }, 
            dateOptions: 'createdAt', 
            sumOptions: '$totalAmount'
        }
        const result = await getMonthlyData(data)(req, res, next);

        res.status(200).json({
            success: true,
            monthlyTransports: result,
        });
});

