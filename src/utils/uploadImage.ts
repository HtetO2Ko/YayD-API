import { bucket } from '../config/firebaseConfig';
import ErrorHandler from './ErrorHandler';

export const uploadImages = async (files: Express.Multer.File[], folder: string, currentImages?: string[]): Promise<string[]> => {
    // Delete old images if they exist
    if (currentImages) {
        for (const image of currentImages) {
            const oldFile = bucket.file(image.replace(`${process.env.FIREBASE_DOMAIN}/${bucket.name}/`, ''));
            try {
                await oldFile.delete();
                console.log(`Old image ${image} deleted successfully`);
            } catch (err) {
                console.error(`Failed to delete old image ${image}:`, err);
                // throw new ErrorHandler("Failed to delete old images", 500);
            }
        }
    }

    // Upload new images
    const uploadPromises = files.map((file) => {
        const blob = bucket.file(`${folder}/${Date.now().toString()}${file.originalname.trim()}`);
        const blobStream = blob.createWriteStream({
            resumable: false,
            contentType: file.mimetype,
        });

        return new Promise<string>((resolve, reject) => {
            blobStream.on('error', (err) => {
                console.error("Failed to upload image:", err);
                reject(new ErrorHandler("Failed to upload image", 500));
            });

            blobStream.on('finish', async () => {
                try {
                    await blob.makePublic();
                    const publicUrl = `${process.env.FIREBASE_DOMAIN}/${bucket.name}/${blob.name}`;
                    resolve(publicUrl);
                } catch (err) {
                    console.error("Failed to make image public:", err);
                    reject(new ErrorHandler("Failed to make image public", 500));
                }
            });

            blobStream.end(file.buffer);
        });
    });

    return Promise.all(uploadPromises);
};
