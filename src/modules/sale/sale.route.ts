import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { createOneSale, deleteOneSale, getAllBalanceDue, getAllBalanceDueByCustomerId, getAllBalanceDueByDateRange, getAllSales, getAllSalesByCustomerId, getAllSalesByDateRange, getAllSalesByDay, getAllSalesByMonth, getAllSalesByProductId, getAllSalesBySellerId, getAllSalesBySellerIdAndCustomerId, getMonthlySalesByYear, getOneSale, updateSale } from './sale.controller';

const saleRouter = express.Router();

saleRouter.get(
    '/get-all-sales', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllSales,
);

saleRouter.get(
    '/get-all-sales-by-productId/:productId', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllSalesByProductId,
);

saleRouter.get(
    '/get-all-sales-by-customerId/:customerId', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllSalesByCustomerId,
);

saleRouter.get(
    '/get-all-balanceDue', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllBalanceDue,
);

saleRouter.get(
    '/get-all-balanceDue-by-dateRange/:startDate/:endDate', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    getAllBalanceDueByDateRange,
);

saleRouter.get(
    '/get-all-balanceDue-by-customerId/:customerId', 
    isAuthenticated, 
    getAllBalanceDueByCustomerId,
);

saleRouter.get(
    '/get-all-sales-by-sellerId/:sellerId', 
    isAuthenticated, 
    getAllSalesBySellerId
);

saleRouter.get(
    '/get-all-sales-by-sellerId-and-customerId/:sellerId/:customerId', 
    isAuthenticated, 
    getAllSalesBySellerIdAndCustomerId
);

saleRouter.get(
    '/get-one-sale/:saleId', 
    isAuthenticated, 
    getOneSale,
);

saleRouter.get(
    '/get-all-sales-by-day/:day', 
    isAuthenticated, 
    getAllSalesByDay
);

saleRouter.get(
    '/get-all-sales-by-month/:month', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllSalesByMonth
);

saleRouter.get(
    '/get-all-sales-by-dateRange/:startDate/:endDate', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllSalesByDateRange
);

saleRouter.get(
    '/get-monthly-sales-by-year/:year', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getMonthlySalesByYear
);

saleRouter.post(
    '/create-one-sale', 
    isAuthenticated, 
    createOneSale
);

saleRouter.put(
    '/update-sale/:saleId', 
    isAuthenticated, 
    updateSale
);

saleRouter.delete(
    '/delete-one-sale/:saleId', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteOneSale,
);

export default saleRouter;