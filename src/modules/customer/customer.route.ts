import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { createCustomer, createManyCustomers, deleteCustomer, getAllCustomers, getAllCustomersByLocation, getAllCustomersByRouteID, getOneCustomer, updateCustomer, updateCustomerStatus } from './customer.controller';

const customerRouter = express.Router();

customerRouter.get(
    '/get-all-customers', 
    isAuthenticated, 
    getAllCustomers
);

customerRouter.get(
    '/get-all-customers-by-location', 
    isAuthenticated, 
    getAllCustomersByLocation
);

customerRouter.get(
    '/get-all-customers-by-routeId/:routeId', 
    isAuthenticated, 
    getAllCustomersByRouteID
);

customerRouter.get(
    '/get-one-customer/:customerId', 
    isAuthenticated, 
    getOneCustomer
);

customerRouter.post(
    '/create-one-customer', 
    isAuthenticated, 
    createCustomer
);

customerRouter.post(
    '/create-many-customers', 
    isAuthenticated, 
    createManyCustomers
);

customerRouter.put(
    '/update-customer/:customerId', 
    isAuthenticated, 
    updateCustomer
);

customerRouter.put(
    '/update-customer-status', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    updateCustomerStatus
);

customerRouter.delete(
    '/delete-one-customer/:customerId', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteCustomer
);

export default customerRouter;