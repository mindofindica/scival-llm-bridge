import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  mockResearchers,
  mockPublications,
  mockCollaborationNetworks,
  mockTrendingTopics,
  mockBenchmarks
} from './mock-data';
import { ApiResponse, ErrorResponse } from './types';

const router = Router();

// Helper to create API response wrapper
function apiResponse<T>(data: T): ApiResponse<T> {
  return {
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      source: 'mock',
      version: '0.1.0'
    }
  };
}

// Helper for error responses
function errorResponse(error: string, code: string, details?: string): ErrorResponse {
  return { error, code, details };
}

/**
 * GET /researcher/:id
 * Retrieve researcher profile by ID
 */
router.get('/researcher/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const researcher = mockResearchers[id];
  
  if (!researcher) {
    return res.status(404).json(
      errorResponse('Researcher not found', 'NOT_FOUND', `No researcher with ID: ${id}`)
    );
  }
  
  res.json(apiResponse(researcher));
});

/**
 * GET /researcher/:id/publications
 * Get publications for a researcher
 * Query params: year (optional), limit (optional)
 */
const publicationsQuerySchema = z.object({
  year: z.string().optional(),
  limit: z.string().optional()
});

router.get('/researcher/:id/publications', (req: Request, res: Response) => {
  const { id } = req.params;
  const query = publicationsQuerySchema.safeParse(req.query);
  
  if (!query.success) {
    return res.status(400).json(
      errorResponse('Invalid query parameters', 'INVALID_PARAMS', query.error.message)
    );
  }
  
  const researcher = mockResearchers[id];
  if (!researcher) {
    return res.status(404).json(
      errorResponse('Researcher not found', 'NOT_FOUND')
    );
  }
  
  let pubs = mockPublications.filter(p => 
    p.authors.some(a => a.toLowerCase().includes(researcher.name.toLowerCase().split(' ')[1]))
  );
  
  if (query.data.year) {
    const year = parseInt(query.data.year);
    pubs = pubs.filter(p => p.year === year);
  }
  
  if (query.data.limit) {
    const limit = parseInt(query.data.limit);
    pubs = pubs.slice(0, limit);
  }
  
  res.json(apiResponse({
    researcher_id: id,
    researcher_name: researcher.name,
    publications: pubs,
    total_count: pubs.length
  }));
});

/**
 * GET /collaboration/:id
 * Get collaboration network for a researcher
 */
router.get('/collaboration/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const network = mockCollaborationNetworks[id];
  
  if (!network) {
    return res.status(404).json(
      errorResponse('Collaboration network not found', 'NOT_FOUND')
    );
  }
  
  res.json(apiResponse(network));
});

/**
 * GET /trending
 * Get trending research topics
 * Query params: field (optional), minGrowth (optional), limit (optional)
 */
const trendingQuerySchema = z.object({
  field: z.string().optional(),
  minGrowth: z.string().optional(),
  limit: z.string().optional()
});

router.get('/trending', (req: Request, res: Response) => {
  const query = trendingQuerySchema.safeParse(req.query);
  
  if (!query.success) {
    return res.status(400).json(
      errorResponse('Invalid query parameters', 'INVALID_PARAMS', query.error.message)
    );
  }
  
  let topics = [...mockTrendingTopics];
  
  if (query.data.field) {
    topics = topics.filter(t => 
      t.field.toLowerCase().includes(query.data.field!.toLowerCase())
    );
  }
  
  if (query.data.minGrowth) {
    const minGrowth = parseInt(query.data.minGrowth);
    topics = topics.filter(t => t.growth_rate_percentage >= minGrowth);
  }
  
  // Sort by significance score
  topics.sort((a, b) => b.significance_score - a.significance_score);
  
  if (query.data.limit) {
    const limit = parseInt(query.data.limit);
    topics = topics.slice(0, limit);
  }
  
  res.json(apiResponse({
    topics,
    total_count: topics.length
  }));
});

/**
 * GET /benchmark/:id
 * Get benchmark comparison for a researcher or institution
 */
router.get('/benchmark/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const benchmark = mockBenchmarks[id];
  
  if (!benchmark) {
    return res.status(404).json(
      errorResponse('Benchmark not found', 'NOT_FOUND', `No benchmark data for ID: ${id}`)
    );
  }
  
  res.json(apiResponse(benchmark));
});

/**
 * GET /search/researchers
 * Search researchers by name or affiliation
 */
const searchQuerySchema = z.object({
  q: z.string().min(1),
  limit: z.string().optional()
});

router.get('/search/researchers', (req: Request, res: Response) => {
  const query = searchQuerySchema.safeParse(req.query);
  
  if (!query.success) {
    return res.status(400).json(
      errorResponse('Query parameter "q" is required', 'MISSING_QUERY', query.error.message)
    );
  }
  
  const searchTerm = query.data.q.toLowerCase();
  
  const results = Object.values(mockResearchers).filter(r =>
    r.name.toLowerCase().includes(searchTerm) ||
    r.affiliation.toLowerCase().includes(searchTerm) ||
    r.fields_of_research.some(f => f.toLowerCase().includes(searchTerm))
  );
  
  let limited = results;
  if (query.data.limit) {
    const limit = parseInt(query.data.limit);
    limited = results.slice(0, limit);
  }
  
  res.json(apiResponse({
    query: query.data.q,
    results: limited,
    total_count: results.length
  }));
});

// Health check endpoint
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'scival-llm-bridge',
    version: '0.1.0',
    timestamp: new Date().toISOString()
  });
});

export default router;
