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
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const app = express();

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'L-Shop API Documentation',
      version: '1.0.0',
      description: 'API documentation for the L-Shop e-commerce store backend.',
    },
    servers: [
      {
        url: 'http://localhost:2301',
      },
    ],
  },
  apis: ['./src/routers/*.ts', './src/controllers/**/*.ts', './server/src/routers/*.ts', './server/src/controllers/**/*.ts'],
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);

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
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Server started on port ${PORT}`);
    });
}

export { app };
