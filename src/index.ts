import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // CORS for LLM tool access
app.use(express.json());

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Mount routes
app.use('/api', routes);

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    service: 'SciVal LLM Bridge',
    version: '0.1.0',
    description: 'LLM-friendly API for SciVal research metrics',
    documentation: '/api/docs',
    health: '/api/health',
    endpoints: {
      researcher: '/api/researcher/:id',
      publications: '/api/researcher/:id/publications',
      collaboration: '/api/collaboration/:id',
      trending: '/api/trending',
      benchmark: '/api/benchmark/:id',
      search: '/api/search/researchers?q=query'
    }
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'Not Found',
    code: 'NOT_FOUND',
    message: 'The requested endpoint does not exist'
  });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    code: 'INTERNAL_ERROR',
    message: err.message
  });
});

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 SciVal LLM Bridge running on port ${PORT}`);
    console.log(`📚 Docs: http://localhost:${PORT}/`);
    console.log(`💚 Health: http://localhost:${PORT}/api/health`);
  });
}

export default app;
