import { Request, Response, NextFunction } from 'express';
import { ErrorHandler, paginatedResults, checkIfExists, getEachDayData, getEachMonthData, getDateRangeData, getMonthlyData } from '../../utils';
import { CatchAsyncError } from '../../middlewares';
import { IAnalyticData } from '../../types/IAnalyticData';
import { IProduct } from '../product/IProduct';
import { ISale } from './ISale';
import { ICustomer } from '../customer/ICustomer';
import { IUser } from '../user/IUser';
import { ITransport } from '../transport/ITransport';
import ProductModel from '../product/product.model';
import SaleModel from './sale.model';
import CustomerModel from '../customer/customer.model';
import UserModel from '../user/user.model';
import TransportModel from '../transport/transport.model';
import { parseISO, eachDayOfInterval, format } from 'date-fns';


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

const saleAnalyticData: IAnalyticData = {
    model: SaleModel,
    matchOptions: { $or: [{ deleted: false}, { deleted: undefined }] },
    dateOptions: 'createdAt',
    populateOptions: salePopulate
}

// Create sale
export const createOneSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customer, products, returnProducts, remark, saleBy, receiveAmount, t1, t2, t3 } = req.body as Partial<ISale>;
        const { transportId } = req.body;
        if (!customer || !products.length || !saleBy || !receiveAmount) {
            return next(new ErrorHandler("Please provide customer, seller, receive amount and products!", 400));
        }
        await checkIfExists<ICustomer>(CustomerModel, customer, "Customer is not found!");
        await checkIfExists<IUser>(UserModel, saleBy, "Seller is not found!");

        let transport: ITransport;
        if(transportId) {
            transport = await checkIfExists<ITransport>(TransportModel, transportId, "Transport is not found!");
        }
        console.log("transport >>", transport)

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

            const amount = foundProduct.price * i.qty;
            i.amount = amount;
            totalAmount += amount;

            if(transport && transport._id) {
                for (const transportProduct of transport.products) {
                    if (foundProduct._id.toString() === transportProduct.product.toString()) {
                        transportProduct.soldQty += i.qty;
                        break;
                    }
                }
                await transport.save();
            }
        }

        let balanceDue: number = 0;
        if(totalAmount > receiveAmount) {
            balanceDue = totalAmount - receiveAmount;
        }

        let totalReturnQty: number = 0;
        for (const i of returnProducts) {
            if (!i.product || !i.qty) {
                return next(new ErrorHandler("Please provide return product and quantity!", 400));
            }
            
            const foundProduct = await checkIfExists<IProduct>(
                ProductModel, 
                i.product, 
                `Product with id - ${i.product} is not found!`,
            );
            totalReturnQty += i.qty;
        }

        const sale = await SaleModel.create(
            { customer, products, totalAmount, receiveAmount, balanceDue, returnProducts, totalReturnQty, remark, saleBy, t1, t2, t3 }
        );

        res.status(201).json({
            success: true,
            sale,
        });
    }
);

// Update sale
export const updateSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { saleId } = req.params;
        const { remark, returnProducts, t1, t2, t3 } = req.body as Partial<ISale>;
        const { updatedAmount } = req.body;

        const foundSale = await checkIfExists<ISale>(SaleModel, saleId, "Sale is not found!");
        if(req.user?.role === 0 && req.user?._id.toString() !== foundSale.saleBy.toString()) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }

        if(returnProducts !== undefined && foundSale.returnProducts !== returnProducts) {
            let totalReturnQty: number = 0;
            for (const i of returnProducts) {
                if (!i.product || !i.qty) {
                    return next(new ErrorHandler("Please provide return product and quantity!", 400));
                }
                
                const foundProduct = await checkIfExists<IProduct>(
                    ProductModel, 
                    i.product, 
                    `Product with id - ${i.product} is not found!`,
                );
                totalReturnQty += i.qty;
            }
            foundSale.totalReturnQty = totalReturnQty;
            foundSale.returnProducts = returnProducts;
        }

        if(updatedAmount !== undefined && updatedAmount > 0) {
            foundSale.balanceDue = foundSale.balanceDue - updatedAmount;
        }

        if (remark) foundSale.remark = remark;
        if (t1) foundSale.t1 = t1;
        if (t2) foundSale.t2 = t2;
        if (t3) foundSale.t3 = t3;

        const updatedSale = await foundSale.save();

        res.status(200).json({
            success: true,
            updatedSale,
        });
    }
);

// Delete one  sale
export const deleteOneSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { saleId } = req.params;

        const foundSale = await checkIfExists<ISale>(SaleModel, saleId, " sale is not found!");

        // await foundSale.deleteOne();
        foundSale.deleted = true;
        await foundSale.save();

        res.status(200).json({
            success: true,
            message: "Sale is deleted successfully!"
        });
    }
);


// Get all  sales
export const getAllSales = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const sales = await paginatedResults(
            SaleModel,
            { $or: [{ deleted: false}, { deleted: undefined }] },
            salePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
    }
);

// Get one  sale 
export const getOneSale = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { saleId } = req.params;

        const sale = await SaleModel.findById(saleId)
        .populate(salePopulate)
        if (!sale || sale.deleted) {
            return next(new ErrorHandler("Sale is not found!", 404));
        }

        if(req.user?.role === 0 && req.user?._id.toString() !== sale.saleBy.toString()) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }

        res.status(200).json({
            success: true,
            sale
        });
    }
);


// Get all sales by productId
export const getAllSalesByProductId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { productId } = req.params;
        await checkIfExists<IProduct>(ProductModel, productId, "Product is not found!");

        const sales = await paginatedResults(
            SaleModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                products: { 
                    $elemMatch: { product: productId } 
                }
            },
            salePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
    }
);


// Get all sales by customerId
export const getAllSalesByCustomerId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customerId } = req.params;
        await checkIfExists<ICustomer>(CustomerModel, customerId, "Customer is not found!");

        const sales = await paginatedResults(
            SaleModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                customer: customerId
            },
            salePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
    }
);

// Get totalBalanceDue
export const getAllBalanceDue = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const sales = await SaleModel
                        .find({
                            $or: [{ deleted: false}, { deleted: undefined }],
                            balanceDue: { $gt: 0 }
                        })
                        .populate(salePopulate)
                        .sort({ createdAt: -1 })
                        .exec();
        
        let totalBalanceDue: number = sales.length && sales.reduce((acc, sale) => acc + sale.balanceDue, 0)

        res.status(200).json({
            success: true,
            totalBalanceDue,
            sales,
        });
    }
);


// Get all balancedue by date range
export const getAllBalanceDueByDateRange = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {  
        let filterBy = { ...saleAnalyticData, matchOptions: { $or: [{ deleted: false}, { deleted: undefined }], balanceDue: { $gt: 0 }} }
        const sales = await getDateRangeData(filterBy)(req, res, next) as ISale[];

        let totalBalanceDue: number = sales.length && sales.reduce((acc, sale) => acc + sale.balanceDue, 0)

        res.status(200).json({
            success: true,
            totalBalanceDue,
            sales,
        });
    }
);

// Get totalBalanceDue by customerId
export const getAllBalanceDueByCustomerId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { customerId } = req.params;
        if (req.user.role === 0 && req.user._id.toString() !== customerId) {
            return next(new ErrorHandler("Not Allow!", 403));
        }
        await checkIfExists<ICustomer>(CustomerModel, customerId, "Customer is not found!");

        const sales = await SaleModel
                        .find({
                            $or: [{ deleted: false}, { deleted: undefined }],
                            customer: customerId,
                            balanceDue: { $gt: 0 }
                        })
                        .populate(salePopulate)
                        .sort({ createdAt: -1 })
                        .exec();
        
        let totalBalanceDue: number = sales.length && sales.reduce((acc, sale) => acc + sale.balanceDue, 0)

        res.status(200).json({
            success: true,
            totalBalanceDue,
            sales,
        });
    }
);

export const getAllSalesBySellerId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { sellerId } = req.params;
        const saleBy = req.user
        if(saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }
        await checkIfExists<IUser>(UserModel, sellerId, "Seller is not found!");

        const sales = await paginatedResults(
            SaleModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                saleBy: sellerId
            },
            salePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
    }
);


export const getAllSalesBySellerIdAndCustomerId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { sellerId, customerId } = req.params;
        const saleBy = req.user
        if(saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }
        await checkIfExists<IUser>(UserModel, sellerId, "Seller is not found!");
        await checkIfExists<ICustomer>(CustomerModel, customerId, "Customer is not found!");

        const sales = await paginatedResults(
            SaleModel,
            {
                $or: [{ deleted: false}, { deleted: undefined }],
                saleBy: sellerId,
                customer: customerId,
            },
            salePopulate,
            { createdAt: -1 }
        )(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
    }
);


// Get all  sales by day
export const getAllSalesByDay = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        let filterBy = saleAnalyticData;
        const { sellerId } = req.query as { sellerId: string };
        const saleBy = req.user;
        if(sellerId) {
            if(saleBy?.role === 0 && saleBy?._id.toString() !== sellerId) {
                return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
            }
            await checkIfExists<IUser>(UserModel, sellerId, "Seller is not found!");
            filterBy = { ...saleAnalyticData, matchOptions: { $or: [{ deleted: false}, { deleted: undefined }], saleBy: sellerId } }
        }

        const sales = await getEachDayData(filterBy)(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
});

// Get All  sales By Month:
export const getAllSalesByMonth = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const sales = await getEachMonthData(saleAnalyticData)(req, res, next);

        res.status(200).json({
            success: true,
            sales,
        });
});

// Get all  sales by date range
export const getAllSalesByDateRange = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {  
        const { select } = req.query;
        const { startDate, endDate } = req.params;

        const allDates = eachDayOfInterval({
            start: parseISO(startDate),
            end: parseISO(endDate)
        }).map(date => format(date, 'yyyy-MM-dd'));

        const sales = await getDateRangeData(saleAnalyticData)(req, res, next) as ISale[];

        if (select === 'customers-and-products') {
            const productAggregation: Record<string, { product: any; qty: number; amount: number; }> = {};
            const returnProductAggregation: Record<string, { product: any; qty: number }> = {};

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
        } else if (select === 'sale-count') {
            const salesCountByDate = sales.reduce((acc: any, sale: ISale) => {
                const saleDate = format(new Date(sale.createdAt), 'yyyy-MM-dd');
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
    }
);

// Get total Sales for each month in a specific year only admin
export const getMonthlySalesByYear = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const data: IAnalyticData = {
            model: SaleModel, 
            matchOptions: { $or: [{ deleted: false}, { deleted: undefined }] }, 
            dateOptions: 'createdAt', 
            sumOptions: '$totalAmount'
        }
        const result = await getMonthlyData(data)(req, res, next);

        res.status(200).json({
            success: true,
            monthlySales: result,
        });
});

