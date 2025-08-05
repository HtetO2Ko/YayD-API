import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { createManyTransports, createTransport, deleteOneTransport, getAllTransports, getAllTransportsByDateRange, getAllTransportsByDay, getAllTransportsByDayAndDeliveryManId, getAllTransportsByDeliveryManId, getAllTransportsByMonth, getAllTransportsByProductId, getAllTransportsByRouteId, getMonthlyTransportsByYear, getOneTransport, updateTransport } from './transport.controller';

const transportRouter = express.Router();

transportRouter.get(
    '/get-all-transports', 
    isAuthenticated, 
    getAllTransports
);

transportRouter.get(
    '/get-all-transports-by-productId/:productId', 
    isAuthenticated, 
    getAllTransportsByProductId
);

transportRouter.get(
    '/get-all-transports-by-routeId/:routeId', 
    isAuthenticated, 
    getAllTransportsByRouteId
);

transportRouter.get(
    '/get-all-transports-by-deliveryManId/:deliveryManId', 
    isAuthenticated, 
    getAllTransportsByDeliveryManId
);

transportRouter.get(
    '/get-one-transport/:transportId', 
    isAuthenticated, 
    getOneTransport
);

transportRouter.get(
    '/get-all-transports-by-day-and-deliveryManId/:day/:deliveryManId', 
    isAuthenticated, 
    getAllTransportsByDayAndDeliveryManId
);

transportRouter.get(
    '/get-all-transports-by-day/:day', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllTransportsByDay
);

transportRouter.get(
    '/get-all-transports-by-month/:month', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllTransportsByMonth
);

transportRouter.get(
    '/get-all-transports-by-dateRange/:startDate/:endDate', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllTransportsByDateRange
);

transportRouter.get(
    '/get-monthly-transports-by-year/:year', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getMonthlyTransportsByYear
);

transportRouter.post(
    '/create-one-transport', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    createTransport
);

transportRouter.post(
    '/create-many-transports', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    createManyTransports
);

transportRouter.put(
    '/update-transport/:transportId', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    updateTransport
);

transportRouter.delete(
    '/delete-one-transport/:transportId', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteOneTransport,
);

export default transportRouter;