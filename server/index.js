import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import { apiLimiter } from './middlewares/rateLimitMiddleware.js';
import authRoutes from './routes/authRoute.js';
import userRoutes from './routes/userRoute.js';
import recordRoutes from './routes/recordRoute.js';
import dashboardRoutes from './routes/dashboardroute.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// API Rate Limiting over Redis
app.use(apiLimiter);

// Load and Attach Swagger API Docs
const swaggerData = JSON.parse(fs.readFileSync('./swagger.json', 'utf8'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerData));

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
    });
});

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Server is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running at port ${PORT}`);
});
