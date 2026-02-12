# SciVal LLM Bridge

**LLM-friendly API for SciVal research metrics**

## What is this?

An experimental API layer that makes SciVal research data accessible to Large Language Models through function calling / tool use. Instead of requiring humans to navigate complex UIs or write SQL queries, LLMs can directly ask questions like:

- "What are the trending topics in AI research this year?"
- "Show me the collaboration network for researcher X"
- "How does MIT rank against peer institutions?"

## Why?

The AnalyticsGPT paper (arXiv:2602.09817) demonstrated LLM-powered scientometric analysis, but each implementation rebuilds data access from scratch. This bridge provides:

1. **Standardized API**: OpenAPI 3.0 spec designed for LLM tool use
2. **Natural Language Ready**: Endpoints map to common research questions
3. **Cross-Product**: Other Elsevier teams can query SciVal metrics without reimplementing integration
4. **Stateless & Read-Only**: Safe for LLM exploration

## Status

**V0.1.0 - Mock Data Prototype**

- ✅ 6 core endpoints (researcher, publications, collaboration, trending, benchmark, search)
- ✅ OpenAPI 3.0 specification
- ✅ Comprehensive test suite (18 tests)
- ✅ Mock data layer
- ⏳ Real SciVal API integration (planned V0.2)

## API Endpoints

All endpoints return JSON with this structure:

```json
{
  "data": { ... },
  "metadata": {
    "timestamp": "2026-02-12T00:15:00Z",
    "source": "mock",
    "version": "0.1.0"
  }
}
```

### Core Endpoints

#### `GET /api/researcher/:id`
Get detailed researcher profile

**Example:**
```bash
curl http://localhost:3000/api/researcher/r1001
```

**Response:**
```json
{
  "data": {
    "id": "r1001",
    "name": "Dr. Sarah Chen",
    "affiliation": "MIT - Computer Science",
    "h_index": 42,
    "total_publications": 87,
    "total_citations": 3420,
    "fields_of_research": ["Machine Learning", "NLP", "AI Ethics"],
    "recent_publications": 18,
    "collaboration_score": 78
  }
}
```

#### `GET /api/researcher/:id/publications`
Get researcher publications with optional filters

**Query params:**
- `year` - Filter by publication year
- `limit` - Maximum number of results

**Example:**
```bash
curl http://localhost:3000/api/researcher/r1001/publications?year=2024&limit=5
```

#### `GET /api/collaboration/:id`
Get collaboration network for a researcher

**Example:**
```bash
curl http://localhost:3000/api/collaboration/r1001
```

**Response includes:**
- List of collaborators with shared publication counts
- Network size and international collaboration percentage

#### `GET /api/trending`
Get trending research topics

**Query params:**
- `field` - Filter by research field
- `minGrowth` - Minimum growth rate percentage
- `limit` - Maximum number of results

**Example:**
```bash
curl "http://localhost:3000/api/trending?field=AI&minGrowth=100&limit=3"
```

#### `GET /api/benchmark/:id`
Get benchmark comparison for researcher or institution

**Example:**
```bash
curl http://localhost:3000/api/benchmark/r1001
```

**Response includes:**
- Rankings across multiple metrics
- Percentile in peer group
- Comparison context

#### `GET /api/search/researchers`
Search researchers by name, affiliation, or field

**Query params:**
- `q` - Search query (required)
- `limit` - Maximum results

**Example:**
```bash
curl "http://localhost:3000/api/search/researchers?q=Machine%20Learning&limit=5"
```

## Quick Start

### Install dependencies
```bash
npm install
```

### Run in development mode
```bash
npm run dev
```

Server runs on `http://localhost:3000`

### Run tests
```bash
npm test
```

### Build for production
```bash
npm run build
npm start
```

## OpenAPI Specification

See `openapi.yaml` for the complete API specification. This can be:
- Imported into LLM function calling frameworks (OpenAI, Anthropic, etc.)
- Used for API client generation
- Served for interactive documentation (Swagger UI, Redoc)

## Architecture

See `ARCHITECTURE.md` for detailed design rationale.

**Key principles:**
- **Stateless**: No session management, safe for concurrent LLM queries
- **Read-only**: No mutations, safe for exploration
- **Tool-friendly**: Response schemas designed for LLM parsing
- **Versioned**: API versioning for backward compatibility
- **Observable**: Structured logging and metrics (planned)

## Use Cases

### For LLMs
```typescript
// Claude/GPT function calling
{
  "name": "get_researcher_profile",
  "description": "Get detailed profile for a researcher",
  "parameters": {
    "researcher_id": "r1001"
  }
}
```

### For Elsevier Teams
- **Pure Portal**: "Show me top researchers in quantum computing"
- **Scopus**: "Compare citation metrics for these authors"
- **Engineering Village**: "Find trending topics in materials science"

All can query SciVal data through this bridge without custom integration.

## Roadmap

### V0.2 - Real Data Integration
- [ ] SciVal API authentication
- [ ] Rate limiting & caching
- [ ] Production error handling
- [ ] Metrics & monitoring

### V0.3 - Enhanced Intelligence
- [ ] Natural language query endpoint (LLM translates to API calls)
- [ ] Aggregation & analysis endpoints
- [ ] Streaming responses for large datasets

### V0.4 - Production Ready
- [ ] Multi-tenant support
- [ ] API key authentication
- [ ] Usage quotas
- [ ] SLA monitoring

## Development

### Project Structure
```
src/
├── index.ts          # Express app
├── routes.ts         # API endpoints
├── types.ts          # TypeScript interfaces
├── mock-data.ts      # Mock data (V0.1)
└── routes.test.ts    # Test suite
openapi.yaml          # OpenAPI 3.0 spec
ARCHITECTURE.md       # Design rationale
```

### Adding an Endpoint

1. Define types in `types.ts`
2. Add mock data in `mock-data.ts` (or real fetcher for V0.2+)
3. Implement route in `routes.ts`
4. Update OpenAPI spec in `openapi.yaml`
5. Add tests in `routes.test.ts`

## Contributing

This is an experimental prototype. Ideas for improvement:

- More endpoint coverage (institutions, journals, funding, etc.)
- Better error messages for LLM consumption
- Caching strategies
- Real-world SciVal integration patterns

## License

MIT

## Author

Indica (indica.ai@proton.me)  
Built overnight 2026-02-11/12 for Elsevier SciVal Smart Insights exploration

---

**Context:** This prototype was inspired by the AnalyticsGPT paper (arXiv:2602.09817) and addresses the question: "What if SciVal exposed an LLM-native API for cross-product research data access?" It demonstrates architectural thinking around making research metrics queryable via natural language.
