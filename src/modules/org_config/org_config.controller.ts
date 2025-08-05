import { Request, Response, NextFunction } from 'express';
import { ErrorHandler, checkIfExists } from '../../utils';
import { CatchAsyncError } from '../../middlewares';
import OrgConfigModel, { IDevice, IOrgConfig } from './org_config.model';

// Check deviceId
export const checkDeviceId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { deviceId, appVersion, model, os, osVersion } = req.body as IDevice;

        const orgConfig = await OrgConfigModel.findOne({ name: "org_config"}) as IOrgConfig | null;
        if (!orgConfig) {
            let data: Partial<IOrgConfig> = {
                name: "org_config",
                deviceLimit: 3,
                devices: [{ deviceId, appVersion, model, os, osVersion }],
            }
            await OrgConfigModel.create(data);
        } else {
            const deviceExists = orgConfig.devices.some(i => i.deviceId === deviceId);
            if (!deviceExists) {
                if (orgConfig.devices.length >= orgConfig.deviceLimit) {
                    return next(new ErrorHandler("Device limit exceeded!", 400));
                }
                orgConfig.devices.push({ deviceId, appVersion, model, os, osVersion });
                await orgConfig.save();
            }
        }

        res.status(200).json({
            success: true,
            messge: "Device id is checked successfully!",
        });
    }
);

// Update org config
export const updateOrgConfig = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { deviceLimit, t1, t2, t3 } = req.body as Partial<IOrgConfig>;

        const orgConfig = await OrgConfigModel.findOne({ name: "org_config"}) as IOrgConfig | null;
        if (!orgConfig) {
            return next(new ErrorHandler("Org config is not found!", 404));
        }

        if (deviceLimit > 0) orgConfig.deviceLimit = deviceLimit;
        if (t1) orgConfig.t1 = t1;
        if (t2) orgConfig.t2 = t2;
        if (t3) orgConfig.t3 = t3;

        const updatedOrgConfig = await orgConfig.save();

        res.status(200).json({
            success: true,
            updatedOrgConfig,
        });
    }
);

// Remove device id from org config
export const removeDeviceId = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { deviceId } = req.params as { deviceId: string};
        const orgConfig = await OrgConfigModel.findOne({ name: "org_config"}) as IOrgConfig | null;
        if (!orgConfig) {
            return next(new ErrorHandler("Org config is not found!", 404));
        }
        const deviceExists = orgConfig.devices.some(i => i.deviceId === deviceId);
        if (!deviceExists) {
            return next(new ErrorHandler("Device is not found!", 404));
        } else {
            orgConfig.devices = orgConfig.devices.filter(i => i.deviceId !== deviceId);
            await orgConfig.save();
        }

        res.status(200).json({
            success: true,
            message: "Device id is removed successfully!"
        });
    }
);

// Get org config
export const getOrgConfig = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const orgConfig = await OrgConfigModel.findOne({ name: "org_config"});
        if (!orgConfig) {
            return next(new ErrorHandler("Org config is not found!", 404));
        }

        res.status(200).json({
            success: true,
            orgConfig,
        });
    }
);
