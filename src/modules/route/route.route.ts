import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { createRoute, deleteRoute, getAllRoutes, getOneRoute, updateRoute } from './route.controller';

const routeRouter = express.Router();

routeRouter.get(
    '/get-all-routes', 
    isAuthenticated, 
    getAllRoutes
);

routeRouter.get(
    '/get-one-route/:routeId', 
    isAuthenticated, 
    getOneRoute
);

routeRouter.post(
    '/create-route', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    createRoute
);

routeRouter.put(
    '/update-route/:routeId', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    updateRoute
);

routeRouter.delete(
    '/delete-one-route/:routeId', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteRoute
);

export default routeRouter;