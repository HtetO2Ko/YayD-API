import { Request, Response, NextFunction } from 'express';
import { ErrorHandler, paginatedResults, checkIfExists, getEachDayData, getEachMonthData, getDateRangeData, getMonthlyData } from '../../utils';
import { CatchAsyncError } from '../../middlewares';
import ProductModel from '../product/product.model';
import RetailSaleModel from './retail_sale.model';
import TransportModel from '../transport/transport.model';
import UserModel from '../user/user.model';
import { IProduct } from '../product/IProduct';
import { IAnalyticData } from '../../types/IAnalyticData';
import { IRetailSale } from './IRetailSale';
import { IUser } from '../user/IUser';
import { ITransport } from '../transport/ITransport';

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

const retailSaleAnalyticData: IAnalyticData = {
    model: RetailSaleModel,
    matchOptions: { $or: [{ deleted: false}, { deleted: undefined }] },
    dateOptions: 'createdAt',
    populateOptions: retailSalePopulate
}

// Create retail sale
export const createOneRetailSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { name, phone, email, address, products, saleBy, t1, t2, t3 } = req.body as Partial<IRetailSale>;
        const { transportId } = req.body;
        if (!name || !phone || !products.length || !saleBy) {
            return next(new ErrorHandler("Please provide customer name, phone, seller and products!", 400));
        }

        await checkIfExists<IUser>(UserModel, saleBy, "Seller is not found!");

        let transport: ITransport;
        if(transportId) {
            transport = await checkIfExists<ITransport>(TransportModel, transportId, "Transport is not found!");
        }

        let totalAmount: number = 0;
        for (const i of products) {
            if (!i.product || !i.qty) {
                return next(new ErrorHandler("Please provide product and quantity!", 400));
            }
            
            const foundProduct = await checkIfExists<IProduct>(
                ProductModel, 
                i.product, 
                `Product with id - ${i.product} is not found!`,
            );

            const amount = (foundProduct.retailPrice > 0 ? foundProduct.retailPrice : foundProduct.price) * i.qty;
            i.amount = amount;
            totalAmount += amount;

            if(transport && transport._id) {
                for (const transportProduct of transport.products) {
                    if (foundProduct._id.toString() === transportProduct.product.toString()) {
                        transportProduct.soldQty += i.qty;
                    }
                }
                await transport.save();
            }
        }

        const retailSale = await RetailSaleModel.create(
            { name, phone, email, address, products, saleBy, totalAmount, t1, t2, t3 }
        );

        res.status(201).json({
            success: true,
            retailSale,
        });
    }
);

// Update retail sale
export const updateRetailSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { retailSaleId } = req.params;
        const { name, phone, email, address, t1, t2, t3 } = req.body as Partial<IRetailSale>;

        const foundRetailSale = await checkIfExists<IRetailSale>(RetailSaleModel, retailSaleId, "Retail sale is not found!");

        if(req.user?.role === 0 && req.user?._id.toString() !== foundRetailSale.saleBy.toString()) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }

        if (name) foundRetailSale.name = name;
        if (phone) foundRetailSale.phone = phone;
        if (email) foundRetailSale.email = email;
        if (address) foundRetailSale.address = address;
        if (t1) foundRetailSale.t1 = t1;
        if (t2) foundRetailSale.t2 = t2;
        if (t3) foundRetailSale.t3 = t3;

        const updatedRetailSale = await foundRetailSale.save();

        res.status(200).json({
            success: true,
            updatedRetailSale,
        });
    }
);

// Delete one retail sale
export const deleteOneRetailSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { retailSaleId } = req.params;

        const foundRetailSale = await checkIfExists<IRetailSale>(RetailSaleModel, retailSaleId, "Retail sale is not found!");

        // await foundRetailSale.deleteOne();
        foundRetailSale.deleted = true;
        await foundRetailSale.save();

        res.status(200).json({
            success: true,
            message: "Retail sale is deleted successfully!"
        });
    }
);


// Get all retail sales
export const getAllRetailSales = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const retailSales = await paginatedResults(
            RetailSaleModel,
            { $or: [{ deleted: false}, { deleted: undefined }] },
            retailSalePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            retailSales,
        });
    }
);

// Get one retail sale 
export const getOneRetailSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { retailSaleId } = req.params;

        const retailSale = await RetailSaleModel.findById(retailSaleId)
        .populate(retailSalePopulate)
        if (!retailSale || retailSale.deleted) {
            return next(new ErrorHandler("Retail sale is not found!", 404));
        }

        if(req.user?.role === 0 && req.user?._id.toString() !== retailSale.saleBy.toString()) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }

        res.status(200).json({
            success: true,
            retailSale
        });
    }
);


// Get all retail sales by productId
export const getAllRetailSalesByProductId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { productId } = req.params;
        await checkIfExists<IProduct>(ProductModel, productId, "Product is not found!");

        const retailSales = await paginatedResults(
            RetailSaleModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                products: { 
                    $elemMatch: { product: productId } 
                }
            },
            retailSalePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            retailSales,
        });
    }
);


export const getAllRetailSalesBySellerId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { sellerId } = req.params;
        await checkIfExists<IUser>(UserModel, sellerId, "Seller is not found!");
        
        if(req.user?.role === 0 && req.user?._id.toString() !== sellerId) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }

        const retailSales = await paginatedResults(
            RetailSaleModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                saleBy: sellerId
            },
            retailSalePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            retailSales,
        });
    }
);


// Get all retail sales by day
export const getAllRetailSalesByDay = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        let filterBy = retailSaleAnalyticData;
        const { sellerId } = req.query as { sellerId: string };
        const saleBy = req.user;
        if(sellerId) {
            if(saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
                return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
            }
            await checkIfExists<IUser>(UserModel, sellerId, "Seller is not found!");
            filterBy = { ...retailSaleAnalyticData, matchOptions: { $or: [{ deleted: false}, { deleted: undefined }], saleBy: sellerId } }
        }

        const retailSales = await getEachDayData(filterBy)(req, res, next);

        res.status(200).json({
            success: true,
            retailSales,
        });
});

// Get All retail sales By Month:
export const getAllRetailSalesByMonth = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const retailSales = await getEachMonthData(retailSaleAnalyticData)(req, res, next);

        res.status(200).json({
            success: true,
            retailSales,
        });
});

// Get all retail sales by date range
export const getAllRetailSalesByDateRange = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {  
        const retailSales = await getDateRangeData(retailSaleAnalyticData)(req, res, next);

        res.status(200).json({
            success: true,
            retailSales,
        });
});

// Get total retailSales for each month in a specific year only admin
export const getMonthlyRetailSalesByYear = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const data: IAnalyticData = {
            model: RetailSaleModel, 
            matchOptions: { $or: [{ deleted: false}, { deleted: undefined }] }, 
            dateOptions: 'createdAt', 
            sumOptions: '$totalAmount'
        }
        const result = await getMonthlyData(data)(req, res, next);

        res.status(200).json({
            success: true,
            monthlyRetailSales: result,
        });
});

