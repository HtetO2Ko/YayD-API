"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorMiddleware = void 0;
const utils_1 = require("../utils");
const devErrors = (res, error) => {
    res.status(error.statusCode || 500).json({
        status: error.statusCode,
        message: error.message,
        stackTrace: error.stack,
        error: error
    });
};
const castErrorHandler = (err) => {
    const msg = `Invalid value for ${err.path}: ${err.value}!`;
    return new utils_1.ErrorHandler(msg, 400);
};
const duplicateKeyErrorHandler = (err) => {
    const name = err.keyValue?.name;
    const msg = `The ${name} is already existed. Please use another name!`;
    return new utils_1.ErrorHandler(msg, 400);
};
const validationErrorHandler = (err) => {
    const errors = Object.values(err.errors || {}).map(val => val.message);
    const errorMessages = errors.join('. ');
    const msg = `Invalid input data: ${errorMessages}`;
    return new utils_1.ErrorHandler(msg, 400);
};
const prodErrors = (res, error) => {
    if (error.isOperational) {
        res.status(error.statusCode || 500).json({
            status: error.statusCode,
            message: error.message
        });
    }
    else {
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong! Please try again later.'
        });
    }
};
const ErrorMiddleware = (error, req, res, next) => {
    error.statusCode = error.statusCode || 500;
    error.status = error.status || 'error';
    if (process.env.NODE_ENV === 'development') {
        devErrors(res, error);
    }
    else if (process.env.NODE_ENV === 'production') {
        if (error.name === 'CastError')
            error = castErrorHandler(error);
        if (error.code === 11000)
            error = duplicateKeyErrorHandler(error);
        if (error.name === 'ValidationError')
            error = validationErrorHandler(error);
        prodErrors(res, error);
    }
};
exports.ErrorMiddleware = ErrorMiddleware;
//# sourceMappingURL=error.js.map