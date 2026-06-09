import express from "express";
import console from "node:console";
import cors from "cors";
import authRouter from  "./routers/AuthRouter.ts"
import productRouter from  "./routers/ProductRouter.ts"
import basketRouter from  "./routers/BasketRouter.ts"
import deliveryRouter from "./routers/DeliveryRouter.ts"
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { PORT } from "./config/db.config.ts";
import { errorHandler } from "./middleware/error.middleware.ts";

const app = express();

app.use(morgan('dev'));
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/basket', basketRouter);
app.use('/api/delivery', deliveryRouter);

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
