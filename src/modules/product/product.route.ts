import express from 'express';
import { authorizeRoles, isAuthenticated } from '../../middlewares';
import { createManyProducts, createOneProduct, deleteOneProduct, getAllProducts, getOneProduct, updateProduct } from './product.controller';

const productRouter = express.Router();

productRouter.get(
    '/get-all-products', 
    isAuthenticated, 
    getAllProducts
);

productRouter.get(
    '/get-one-product/:productId', 
    isAuthenticated, 
    getOneProduct
);

productRouter.post(
    '/create-one-product', 
    isAuthenticated, 
    authorizeRoles([1, 2]),
    createOneProduct
);

productRouter.post(
    '/create-many-products', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    createManyProducts
);

productRouter.put(
    '/update-product/:productId', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    updateProduct
);

productRouter.delete(
    '/delete-one-product/:productId', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteOneProduct
);

export default productRouter;