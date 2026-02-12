import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from './index';

describe('SciVal LLM Bridge API', () => {
  describe('GET /', () => {
    it('returns service info', async () => {
      const res = await request(app).get('/');
      expect(res.status).toBe(200);
      expect(res.body.service).toBe('SciVal LLM Bridge');
      expect(res.body.version).toBe('0.1.0');
      expect(res.body.endpoints).toBeDefined();
    });
  });

  describe('GET /api/health', () => {
    it('returns healthy status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('healthy');
      expect(res.body.service).toBe('scival-llm-bridge');
    });
  });

  describe('GET /api/researcher/:id', () => {
    it('returns researcher profile for valid ID', async () => {
      const res = await request(app).get('/api/researcher/r1001');
      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
      expect(res.body.data.name).toBe('Dr. Sarah Chen');
      expect(res.body.data.h_index).toBe(42);
      expect(res.body.metadata.source).toBe('mock');
    });

    it('returns 404 for invalid researcher ID', async () => {
      const res = await request(app).get('/api/researcher/invalid');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Researcher not found');
      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  describe('GET /api/researcher/:id/publications', () => {
    it('returns publications for researcher', async () => {
      const res = await request(app).get('/api/researcher/r1001/publications');
      expect(res.status).toBe(200);
      expect(res.body.data.researcher_id).toBe('r1001');
      expect(res.body.data.publications).toBeDefined();
      expect(Array.isArray(res.body.data.publications)).toBe(true);
    });

    it('filters publications by year', async () => {
      const res = await request(app).get('/api/researcher/r1001/publications?year=2024');
      expect(res.status).toBe(200);
      const pubs = res.body.data.publications;
      if (pubs.length > 0) {
        expect(pubs.every((p: any) => p.year === 2024)).toBe(true);
      }
    });

    it('limits number of publications', async () => {
      const res = await request(app).get('/api/researcher/r1001/publications?limit=1');
      expect(res.status).toBe(200);
      expect(res.body.data.publications.length).toBeLessThanOrEqual(1);
    });

    it('returns 404 for invalid researcher', async () => {
      const res = await request(app).get('/api/researcher/invalid/publications');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/collaboration/:id', () => {
    it('returns collaboration network', async () => {
      const res = await request(app).get('/api/collaboration/r1001');
      expect(res.status).toBe(200);
      expect(res.body.data.researcher_id).toBe('r1001');
      expect(res.body.data.collaborators).toBeDefined();
      expect(Array.isArray(res.body.data.collaborators)).toBe(true);
      expect(res.body.data.network_size).toBeGreaterThan(0);
    });

    it('returns 404 for researcher without collaboration data', async () => {
      const res = await request(app).get('/api/collaboration/r9999');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/trending', () => {
    it('returns trending topics', async () => {
      const res = await request(app).get('/api/trending');
      expect(res.status).toBe(200);
      expect(res.body.data.topics).toBeDefined();
      expect(Array.isArray(res.body.data.topics)).toBe(true);
      expect(res.body.data.topics.length).toBeGreaterThan(0);
    });

    it('filters by field', async () => {
      const res = await request(app).get('/api/trending?field=Artificial');
      expect(res.status).toBe(200);
      const topics = res.body.data.topics;
      if (topics.length > 0) {
        expect(topics.some((t: any) => t.field.includes('Artificial'))).toBe(true);
      }
    });

    it('filters by minimum growth rate', async () => {
      const res = await request(app).get('/api/trending?minGrowth=100');
      expect(res.status).toBe(200);
      const topics = res.body.data.topics;
      expect(topics.every((t: any) => t.growth_rate_percentage >= 100)).toBe(true);
    });

    it('limits number of results', async () => {
      const res = await request(app).get('/api/trending?limit=1');
      expect(res.status).toBe(200);
      expect(res.body.data.topics.length).toBeLessThanOrEqual(1);
    });

    it('sorts by significance score', async () => {
      const res = await request(app).get('/api/trending');
      const topics = res.body.data.topics;
      for (let i = 0; i < topics.length - 1; i++) {
        expect(topics[i].significance_score).toBeGreaterThanOrEqual(
          topics[i + 1].significance_score
        );
      }
    });
  });

  describe('GET /api/benchmark/:id', () => {
    it('returns benchmark for researcher', async () => {
      const res = await request(app).get('/api/benchmark/r1001');
      expect(res.status).toBe(200);
      expect(res.body.data.entity_id).toBe('r1001');
      expect(res.body.data.metrics).toBeDefined();
      expect(res.body.data.percentile).toBeGreaterThan(0);
    });

    it('returns benchmark for institution', async () => {
      const res = await request(app).get('/api/benchmark/i1001');
      expect(res.status).toBe(200);
      expect(res.body.data.entity_type).toBe('institution');
    });

    it('returns 404 for entity without benchmark data', async () => {
      const res = await request(app).get('/api/benchmark/invalid');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/search/researchers', () => {
    it('searches by name', async () => {
      const res = await request(app).get('/api/search/researchers?q=Chen');
      expect(res.status).toBe(200);
      expect(res.body.data.query).toBe('Chen');
      expect(res.body.data.results.length).toBeGreaterThan(0);
      expect(res.body.data.results[0].name).toContain('Chen');
    });

    it('searches by affiliation', async () => {
      const res = await request(app).get('/api/search/researchers?q=MIT');
      expect(res.status).toBe(200);
      const results = res.body.data.results;
      if (results.length > 0) {
        expect(results.some((r: any) => r.affiliation.includes('MIT'))).toBe(true);
      }
    });

    it('searches by field of research', async () => {
      const res = await request(app).get('/api/search/researchers?q=Machine Learning');
      expect(res.status).toBe(200);
      const results = res.body.data.results;
      if (results.length > 0) {
        expect(results.some((r: any) => 
          r.fields_of_research.some((f: string) => f.includes('Machine Learning'))
        )).toBe(true);
      }
    });

    it('limits search results', async () => {
      const res = await request(app).get('/api/search/researchers?q=Dr&limit=1');
      expect(res.status).toBe(200);
      expect(res.body.data.results.length).toBeLessThanOrEqual(1);
    });

    it('returns 400 when query is missing', async () => {
      const res = await request(app).get('/api/search/researchers');
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('MISSING_QUERY');
    });
  });

  describe('Error handling', () => {
    it('returns 404 for unknown endpoints', async () => {
      const res = await request(app).get('/api/nonexistent');
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  describe('Response structure', () => {
    it('includes metadata in all successful responses', async () => {
      const res = await request(app).get('/api/researcher/r1001');
      expect(res.body.metadata).toBeDefined();
      expect(res.body.metadata.timestamp).toBeDefined();
      expect(res.body.metadata.source).toBe('mock');
      expect(res.body.metadata.version).toBe('0.1.0');
    });
  });
});
