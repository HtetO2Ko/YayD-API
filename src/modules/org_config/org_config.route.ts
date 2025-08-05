import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { checkDeviceId, getOrgConfig, removeDeviceId, updateOrgConfig } from './org_config.controller';

const orgConfigRouter = express.Router();

orgConfigRouter.post(
    '/check-deviceId', 
    checkDeviceId
);

orgConfigRouter.get(
    '/get-org-config', 
    isAuthenticated, 
    authorizeRoles([100]),
    getOrgConfig
);

orgConfigRouter.put(
    '/update-org-config', 
    isAuthenticated, 
    authorizeRoles([100]),
    updateOrgConfig
);

orgConfigRouter.put(
    '/remove-deviceId/:deviceId', 
    isAuthenticated, 
    authorizeRoles([100]), 
    removeDeviceId
);

export default orgConfigRouter;