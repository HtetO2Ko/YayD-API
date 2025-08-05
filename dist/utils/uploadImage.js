"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImages = void 0;
const firebaseConfig_1 = require("../config/firebaseConfig");
const ErrorHandler_1 = __importDefault(require("./ErrorHandler"));
const uploadImages = async (files, folder, currentImages) => {
    // Delete old images if they exist
    if (currentImages) {
        for (const image of currentImages) {
            const oldFile = firebaseConfig_1.bucket.file(image.replace(`${process.env.FIREBASE_DOMAIN}/${firebaseConfig_1.bucket.name}/`, ''));
            try {
                await oldFile.delete();
                console.log(`Old image ${image} deleted successfully`);
            }
            catch (err) {
                console.error(`Failed to delete old image ${image}:`, err);
                // throw new ErrorHandler("Failed to delete old images", 500);
            }
        }
    }
    // Upload new images
    const uploadPromises = files.map((file) => {
        const blob = firebaseConfig_1.bucket.file(`${folder}/${Date.now().toString()}${file.originalname.trim()}`);
        const blobStream = blob.createWriteStream({
            resumable: false,
            contentType: file.mimetype,
        });
        return new Promise((resolve, reject) => {
            blobStream.on('error', (err) => {
                console.error("Failed to upload image:", err);
                reject(new ErrorHandler_1.default("Failed to upload image", 500));
            });
            blobStream.on('finish', async () => {
                try {
                    await blob.makePublic();
                    const publicUrl = `${process.env.FIREBASE_DOMAIN}/${firebaseConfig_1.bucket.name}/${blob.name}`;
                    resolve(publicUrl);
                }
                catch (err) {
                    console.error("Failed to make image public:", err);
                    reject(new ErrorHandler_1.default("Failed to make image public", 500));
                }
            });
            blobStream.end(file.buffer);
        });
    });
    return Promise.all(uploadPromises);
};
exports.uploadImages = uploadImages;
//# sourceMappingURL=uploadImage.js.map