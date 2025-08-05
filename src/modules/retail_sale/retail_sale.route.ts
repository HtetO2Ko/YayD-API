import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { createOneRetailSale, deleteOneRetailSale, getAllRetailSales, getAllRetailSalesByDateRange, getAllRetailSalesByDay, getAllRetailSalesByMonth, getAllRetailSalesByProductId, getAllRetailSalesBySellerId, getMonthlyRetailSalesByYear, getOneRetailSale, updateRetailSale } from './retail_sale.controller';

const retailSaleRouter = express.Router();

retailSaleRouter.get(
    '/get-all-retail-sales', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllRetailSales,
);

retailSaleRouter.get(
    '/get-all-retail-sales-by-productId/:productId', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllRetailSalesByProductId,
);

retailSaleRouter.get(
    '/get-all-retail-sales-by-sellerId/:sellerId', 
    isAuthenticated, 
    getAllRetailSalesBySellerId
);


retailSaleRouter.get(
    '/get-one-retail-sale/:retailSaleId', 
    isAuthenticated, 
    getOneRetailSale,
);

retailSaleRouter.get(
    '/get-all-retail-sales-by-day/:day', 
    isAuthenticated, 
    getAllRetailSalesByDay
);

retailSaleRouter.get(
    '/get-all-retail-sales-by-month/:month', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllRetailSalesByMonth
);

retailSaleRouter.get(
    '/get-all-retail-sales-by-dateRange/:startDate/:endDate', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllRetailSalesByDateRange
);

retailSaleRouter.get(
    '/get-monthly-retail-sales-by-year/:year', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getMonthlyRetailSalesByYear
);

retailSaleRouter.post(
    '/create-one-retail-sale', 
    isAuthenticated, 
    createOneRetailSale
);

retailSaleRouter.put(
    '/update-retail-sale/:retailSaleId', 
    isAuthenticated, 
    updateRetailSale
);

retailSaleRouter.delete(
    '/delete-one-retail-sale/:retailSaleId', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteOneRetailSale,
);

export default retailSaleRouter;