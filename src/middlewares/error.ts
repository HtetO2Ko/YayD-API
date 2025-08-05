import { Request, Response, NextFunction } from 'express';
import { ErrorHandler } from '../utils';

interface IError extends Error {
    code?: number;
    statusCode?: number;
    status?: string;
    isOperational?: boolean;
    path?: string;
    value?: string;
    keyValue?: {
        name: string;
    };
    errors?: {
        [key: string]: {
            message: string;
        };
    };
}

const devErrors = (res: Response, error: IError) => {
    res.status(error.statusCode || 500).json({
        status: error.statusCode,
        message: error.message,
        stackTrace: error.stack,
        error: error
    });
}

const castErrorHandler = (err: IError) => {
    const msg = `Invalid value for ${err.path}: ${err.value}!`
    return new ErrorHandler(msg, 400);
}

const duplicateKeyErrorHandler = (err: IError) => {
    const name = err.keyValue?.name;
    const msg = `The ${name} is already existed. Please use another name!`;
    return new ErrorHandler(msg, 400);
}

const validationErrorHandler = (err: IError) => {
    const errors = Object.values(err.errors || {}).map(val => val.message);
    const errorMessages = errors.join('. ');
    const msg = `Invalid input data: ${errorMessages}`;
    return new ErrorHandler(msg, 400);
}

const prodErrors = (res: Response, error: IError) => {
    if (error.isOperational) {
        res.status(error.statusCode || 500).json({
            status: error.statusCode,
            message: error.message
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong! Please try again later.'
        });
    }
}

export const ErrorMiddleware = (error: IError, req: Request, res: Response, next: NextFunction) => {
    error.statusCode = error.statusCode || 500;
    error.status = error.status || 'error';

    if (process.env.NODE_ENV === 'development') {
        devErrors(res, error);
    } else if (process.env.NODE_ENV === 'production') {
        if (error.name === 'CastError') error = castErrorHandler(error);
        if (error.code === 11000) error = duplicateKeyErrorHandler(error);
        if (error.name === 'ValidationError') error = validationErrorHandler(error);

        prodErrors(res, error);
    }
}
