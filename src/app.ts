import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.ts';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.ts';


const app = express();

app.use(cors({
  origin: env.corsOrigin,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(notFoundHandler);
app.use(errorHandler);

export default app;