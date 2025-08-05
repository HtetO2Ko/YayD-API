"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOneProduct = exports.getAllProducts = exports.deleteOneProduct = exports.updateProduct = exports.createManyProducts = exports.createOneProduct = void 0;
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const product_model_1 = __importDefault(require("./product.model"));
// import { bucket } from '../../config/firebaseConfig';
// Create one product
// export const createOneProduct = [
//     upload.array('products'),
//     CatchAsyncError(
//         async (
//             req: Request, 
//             res: Response, 
//             next: NextFunction
//         ) => {
//             const { title, description, price, retailPrice, deliverable, collectable, t1, t2, t3 } = req.body as Partial<IProduct>;
//             if (!title || !price || !deliverable || !collectable ) {
//                 return next(new ErrorHandler("Please provide product title, price, deliverable and collectable!", 400));
//             }
//             let publicUrls: string[] = [];
//             if (req.files && (req.files as Express.Multer.File[]).length > 0) {
//                 const files = req.files as Express.Multer.File[];
//                 publicUrls = await uploadImages(files, 'products');
//             }
//             const product = await ProductModel.create(
//                 { title, description, price, retailPrice, deliverable, collectable, images: publicUrls, t1, t2, t3, }
//             );
//             res.status(201).json({
//                 success: true,
//                 product
//             });
//         }
//     )
// ];
exports.createOneProduct = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { title, description, price, retailPrice, deliverable, collectable, images, t1, t2, t3 } = req.body;
    if (!title || !price) {
        return next(new utils_1.ErrorHandler("Please provide product title and price!", 400));
    }
    const product = await product_model_1.default.create({ title, description, price, retailPrice, deliverable, collectable, images, t1, t2, t3, });
    res.status(201).json({
        success: true,
        product
    });
});
// Create many products
exports.createManyProducts = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const productsArray = req.body;
    if (!Array.isArray(productsArray) || productsArray.length === 0) {
        return next(new utils_1.ErrorHandler("Please provide an array of products!", 400));
    }
    for (const i of productsArray) {
        if (!i.title || !i.price) {
            return next(new utils_1.ErrorHandler("Each product must have product title and price!", 400));
        }
    }
    const createdProducts = await product_model_1.default.insertMany(productsArray);
    res.status(201).json({
        success: true,
        products: createdProducts,
    });
});
// Update product
// export const updateProduct = [
//     upload.array('products'),
//     CatchAsyncError(
//         async (
//             req: Request, 
//             res: Response, 
//             next: NextFunction
//         ) => {
//             const { productId } = req.params;
//             const { title, description, price, retailPrice, deliverable, collectable, t1, t2, t3 } = req.body as Partial<IProduct>;
//             const product = await checkIfExists<IProduct>(ProductModel, productId, "Product is not found!");
//             if (req.files && (req.files as Express.Multer.File[]).length > 0) {
//                 const files = req.files as Express.Multer.File[];
//                 const publicUrls = await uploadImages(files, 'products', product.images);
//                 product.images = publicUrls;
//             }
//             if (title) product.title = title;
//             if (description) product.description = description;
//             if (price) product.price = price;
//             if (retailPrice) product.retailPrice = retailPrice;
//             if (deliverable !== product.deliverable) product.deliverable = deliverable;
//             if (collectable !== product.collectable) product.collectable = collectable;
//             if (t1) product.t1 = t1;
//             if (t2) product.t2 = t2;
//             if (t3) product.t3 = t3;
//             const updatedProduct = await product.save();
//             res.status(200).json({
//                 success: true,
//                 updatedProduct,
//             });
//         }
//     )
// ];
exports.updateProduct = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { productId } = req.params;
    const { title, description, price, retailPrice, deliverable, collectable, images, t1, t2, t3 } = req.body;
    const product = await (0, utils_1.checkIfExists)(product_model_1.default, productId, "Product is not found!");
    if (title)
        product.title = title;
    if (description)
        product.description = description;
    if (price)
        product.price = price;
    if (images.length)
        product.images = images;
    if (retailPrice)
        product.retailPrice = retailPrice;
    if (deliverable !== product.deliverable)
        product.deliverable = deliverable;
    if (collectable !== product.collectable)
        product.collectable = collectable;
    if (t1)
        product.t1 = t1;
    if (t2)
        product.t2 = t2;
    if (t3)
        product.t3 = t3;
    const updatedProduct = await product.save();
    res.status(200).json({
        success: true,
        updatedProduct,
    });
});
// Delete one product
exports.deleteOneProduct = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { productId } = req.params;
    const product = await (0, utils_1.checkIfExists)(product_model_1.default, productId, "Product is not found!");
    // if (product.images.length > 0) {
    //     for (const image of product.images) {
    //         const oldFile = bucket.file(image.replace(`${process.env.FIREBASE_DOMAIN}/${bucket.name}/`, ''));
    //         try {
    //             await oldFile.delete();
    //             console.log("Product image deleted successfully!");
    //         } catch (err) {
    //             console.error("Failed to delete product image:", err);
    //         }
    //     }
    // }
    // await product.deleteOne();
    product.deleted = true;
    await product.save();
    res.status(200).json({
        success: true,
        message: "Product is deleted successfully!"
    });
});
// Get all products
exports.getAllProducts = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const products = await product_model_1.default.find({ $or: [{ deleted: false }, { deleted: undefined }] })
        .sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        products
    });
});
// Get one product
exports.getOneProduct = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { productId } = req.params;
    const product = await product_model_1.default.findById(productId);
    if (!product || product.deleted === true) {
        return next(new utils_1.ErrorHandler("Product not found!", 404));
    }
    res.status(200).json({
        success: true,
        product
    });
});
//# sourceMappingURL=product.controller.js.map