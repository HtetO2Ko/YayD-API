import express, { Request, Response, NextFunction } from "express";
import "dotenv/config";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import sanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import connectDB from "./config/db";
import { ErrorMiddleware } from "./middlewares";

// Routes
import userRouter from './modules/user/user.route';
import productRouter from './modules/product/product.route';
import routeRouter from './modules/route/route.route';
import customerRouter from './modules/customer/customer.route';
import transportRouter from './modules/transport/transport.route';
import retailSaleRouter from './modules/retail_sale/retail_sale.route';
import saleRouter from './modules/sale/sale.route';
import orgConfigRouter from './modules/org_config/org_config.route';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(cors({ origin: "*" }));
app.use(sanitize());
app.use(xss());

app.get("/yay-thant/", (req: Request, res: Response, next: NextFunction) => {
  res.status(200).json({
    success: true,
    message: "yay-thant api is working",
  });
});

app.use(
    "/yay-thant/v1", 
    userRouter,
    productRouter,
    routeRouter,
    customerRouter,
    transportRouter,
    retailSaleRouter,
    saleRouter,
    orgConfigRouter,
);

app.get("*", (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

const port = process.env.PORT || 5000;
const dbUrl = process.env.DB_URL || "";

app.listen(3000, "192.168.1.3", () => {
  console.log(`Server is connected with port ${port}`);
  connectDB(dbUrl);
});

app.use(limiter);
app.use(ErrorMiddleware);
