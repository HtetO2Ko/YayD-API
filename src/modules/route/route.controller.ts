import { Request, Response, NextFunction } from 'express';
import { ErrorHandler, checkIfExists } from '../../utils';
import { CatchAsyncError } from '../../middlewares';
import { IRoute } from './IRoute';
import RouteModel from './route.model';

// Create route
export const createRoute = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { title, description, t1, t2, t3 } = req.body as Partial<IRoute>;
        if (!title) {
            return next(new ErrorHandler("Please provide route title!", 400));
        }

        const route = await RouteModel.create({
            title,
            description,
            t1,
            t2,
            t3,
        });

        res.status(201).json({
            success: true,
            route
        });
    }
);

// Update route
export const updateRoute = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { routeId } = req.params;
        const { title, description, t1, t2, t3 } = req.body as Partial<IRoute>;

        const route = await checkIfExists<IRoute>(RouteModel, routeId, "Route is not found!");

        if (title) route.title = title;
        if (description) route.description = description;
        if (t1) route.t1 = t1;
        if (t2) route.t2 = t2;
        if (t3) route.t3 = t3;

        const updatedRoute = await route.save();

        res.status(200).json({
            success: true,
            updatedRoute,
        });
    }
);

// Delete route
export const deleteRoute = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { routeId } = req.params;
        const route = await checkIfExists<IRoute>(RouteModel, routeId, "Route is not found!");

        // await route.deleteOne();
        route.deleted = true;
        await route.save();

        res.status(200).json({
            success: true,
            message: "Route is deleted successfully!"
        });
    }
);

// Get all routes
export const getAllRoutes = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const routes = await RouteModel.find({ $or: [{ deleted: false}, { deleted: undefined }] }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            routes,
        });
    }
);

// Get one route
export const getOneRoute = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { routeId } = req.params;
        const route = await checkIfExists<IRoute>(RouteModel, routeId, "Route is not found!");

        if (route.deleted) {
            return next(new ErrorHandler("Route is not found!", 404));
        }

        res.status(200).json({
            success: true,
            route
        });
    }
);
