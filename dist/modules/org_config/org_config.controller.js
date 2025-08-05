"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrgConfig = exports.removeDeviceId = exports.updateOrgConfig = exports.checkDeviceId = void 0;
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const org_config_model_1 = __importDefault(require("./org_config.model"));
// Check deviceId
exports.checkDeviceId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { deviceId, appVersion, model, os, osVersion } = req.body;
    const orgConfig = await org_config_model_1.default.findOne({ name: "org_config" });
    if (!orgConfig) {
        let data = {
            name: "org_config",
            deviceLimit: 3,
            devices: [{ deviceId, appVersion, model, os, osVersion }],
        };
        await org_config_model_1.default.create(data);
    }
    else {
        const deviceExists = orgConfig.devices.some(i => i.deviceId === deviceId);
        if (!deviceExists) {
            if (orgConfig.devices.length >= orgConfig.deviceLimit) {
                return next(new utils_1.ErrorHandler("Device limit exceeded!", 400));
            }
            orgConfig.devices.push({ deviceId, appVersion, model, os, osVersion });
            await orgConfig.save();
        }
    }
    res.status(200).json({
        success: true,
        messge: "Device id is checked successfully!",
    });
});
// Update org config
exports.updateOrgConfig = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { deviceLimit, t1, t2, t3 } = req.body;
    const orgConfig = await org_config_model_1.default.findOne({ name: "org_config" });
    if (!orgConfig) {
        return next(new utils_1.ErrorHandler("Org config is not found!", 404));
    }
    if (deviceLimit > 0)
        orgConfig.deviceLimit = deviceLimit;
    if (t1)
        orgConfig.t1 = t1;
    if (t2)
        orgConfig.t2 = t2;
    if (t3)
        orgConfig.t3 = t3;
    const updatedOrgConfig = await orgConfig.save();
    res.status(200).json({
        success: true,
        updatedOrgConfig,
    });
});
// Remove device id from org config
exports.removeDeviceId = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { deviceId } = req.params;
    const orgConfig = await org_config_model_1.default.findOne({ name: "org_config" });
    if (!orgConfig) {
        return next(new utils_1.ErrorHandler("Org config is not found!", 404));
    }
    const deviceExists = orgConfig.devices.some(i => i.deviceId === deviceId);
    if (!deviceExists) {
        return next(new utils_1.ErrorHandler("Device is not found!", 404));
    }
    else {
        orgConfig.devices = orgConfig.devices.filter(i => i.deviceId !== deviceId);
        await orgConfig.save();
    }
    res.status(200).json({
        success: true,
        message: "Device id is removed successfully!"
    });
});
// Get org config
exports.getOrgConfig = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const orgConfig = await org_config_model_1.default.findOne({ name: "org_config" });
    if (!orgConfig) {
        return next(new utils_1.ErrorHandler("Org config is not found!", 404));
    }
    res.status(200).json({
        success: true,
        orgConfig,
    });
});
//# sourceMappingURL=org_config.controller.js.map