import { Request, Response, NextFunction } from 'express';

interface IFunc {
    (req: Request,
    res: Response,
    next: NextFunction) : Promise<any>
}

const CatchAsyncError = (func: IFunc) => {
    return (req: Request, res: Response, next: NextFunction) => {
        func(req, res, next).catch((err: any) => next(err));
    };
}

export default CatchAsyncError;
