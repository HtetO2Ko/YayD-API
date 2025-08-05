"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bucket = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const serviceAccount = {
    type: process.env.SERVICE_ACC_TYPE,
    project_id: process.env.SERVICE_ACC_PROJECT_ID,
    private_key_id: process.env.SERVICE_ACC_PRIVATE_KEY_ID,
    private_key: process.env.SERVICE_ACC_PRIVATE_KEY,
    client_email: process.env.SERVICE_ACC_CLIENT_EMAIL,
    client_id: process.env.SERVICE_ACC_CLIENT_ID,
    auth_uri: process.env.SERVICE_ACC_AUTH_URI,
    token_uri: process.env.SERVICE_ACC_TOKEN_URI,
    auth_provider_x509_cert_url: process.env.SERVICE_ACC_AUTH_PROVIDER_URL,
    client_x509_cert_url: process.env.SERVICE_ACC_CLIENT_CERT_URL,
    universe_domain: process.env.SERVICE_ACC_UNIVERSE_DOMAIN,
};
firebase_admin_1.default.initializeApp({
    credential: firebase_admin_1.default.credential.cert(serviceAccount),
    storageBucket: process.env.STORAGE_BUCKET || "",
});
const bucket = firebase_admin_1.default.storage().bucket();
exports.bucket = bucket;
//# sourceMappingURL=firebaseConfig.js.map