import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import apiRoutes from './routes';
import { errorHandler, notFound } from './middlewares/errorHandler';
import { apiLimiter } from './middlewares/rateLimiters';

const app = express();

// Needed behind a hosting proxy, otherwise every visitor looks like the same IP to the rate limiters
if (env.trustProxy > 0) app.set('trust proxy', env.trustProxy);

if (env.nodeEnv !== 'test') app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use(helmet());
app.use(cors({ origin: env.clientOrigins }));
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiLimiter, apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
