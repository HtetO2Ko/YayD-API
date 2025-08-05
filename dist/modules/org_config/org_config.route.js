"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const middlewares_1 = require("../../middlewares");
const org_config_controller_1 = require("./org_config.controller");
const orgConfigRouter = express_1.default.Router();
orgConfigRouter.post('/check-deviceId', org_config_controller_1.checkDeviceId);
orgConfigRouter.get('/get-org-config', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([100]), org_config_controller_1.getOrgConfig);
orgConfigRouter.put('/update-org-config', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([100]), org_config_controller_1.updateOrgConfig);
orgConfigRouter.put('/remove-deviceId/:deviceId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([100]), org_config_controller_1.removeDeviceId);
exports.default = orgConfigRouter;
//# sourceMappingURL=org_config.route.js.map