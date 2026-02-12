# Architecture

## Design Philosophy

### Problem Statement

Research metrics platforms like SciVal contain rich data, but accessing that data requires:
- Navigating complex UIs
- Understanding SQL/API schemas
- Custom integration for each product
- Domain expertise to ask the right questions

LLMs excel at natural language understanding but need structured, predictable APIs for data access. The AnalyticsGPT paper (arXiv:2602.09817) showed LLM-powered scientometric analysis is possible, but each team rebuilds data integration from scratch.

### Solution: LLM-Native Data Bridge

This bridge sits between SciVal's data layer and LLM consumers (internal tools, other Elsevier products, research assistants). It provides:

1. **Question-Oriented Endpoints**: Map to natural research questions, not database tables
2. **Tool-Use Ready**: OpenAPI spec designed for LLM function calling
3. **Stateless & Safe**: Read-only, no sessions, concurrent-safe
4. **Cross-Product**: Single integration point for all Elsevier teams

## Architecture Layers

```
┌─────────────────────────────────────┐
│  LLM Applications                   │
│  (Pure, Scopus, Smart Insights)     │
└──────────────┬──────────────────────┘
               │ Function calls via OpenAPI
               ▼
┌─────────────────────────────────────┐
│  SciVal LLM Bridge (This Layer)     │
│  - Routes (question-oriented)       │
│  - Validation (Zod)                 │
│  - Response formatting              │
└──────────────┬──────────────────────┘
               │ Authenticated requests
               ▼
┌─────────────────────────────────────┐
│  SciVal API / Database              │
│  (Real metrics data)                │
└─────────────────────────────────────┘
```

## Design Decisions

### 1. Question-Oriented vs Table-Oriented

**Traditional API:**
```
GET /database/researchers?filter=field_eq_ML&join=publications
```

**LLM-Native API:**
```
GET /search/researchers?q=Machine Learning
GET /researcher/:id/publications
```

**Why:** LLMs work better with endpoints that mirror how humans think about questions. "Find researchers in Machine Learning" is more natural than constructing SQL-like queries.

### 2. Stateless & Read-Only

- **No mutations**: All endpoints are GET requests. LLMs can explore safely without breaking data.
- **No sessions**: Each request is independent. LLMs can make parallel queries without state management.
- **Idempotent**: Same query always returns same result (modulo time-based filters).

**Why:** Reduces complexity, eliminates authentication token management per-request, and makes the API safe for experimental/exploratory use.

### 3. Standardized Response Envelope

All successful responses use:
```json
{
  "data": { ... },
  "metadata": {
    "timestamp": "ISO-8601",
    "source": "mock|scival",
    "version": "0.1.0"
  }
}
```

All errors use:
```json
{
  "error": "Human-readable message",
  "code": "MACHINE_READABLE_CODE",
  "details": "Optional context"
}
```

**Why:** 
- LLMs can reliably extract data from consistent structures
- Metadata enables debugging and version tracking
- Error codes allow programmatic handling

### 4. OpenAPI First

The `openapi.yaml` specification is the source of truth. It defines:
- Endpoint paths and methods
- Request/response schemas
- Parameter validation rules
- Human descriptions for LLM context

**Why:**
- LLM frameworks (OpenAI, Anthropic) can auto-generate function calling tools
- API clients can be auto-generated
- Documentation is always in sync with implementation
- Enables API evolution without breaking clients

### 5. Mock-First Development

V0.1 uses mock data, not real SciVal integration.

**Why:**
- Validates API design before infrastructure work
- Enables rapid iteration on endpoint structure
- Provides realistic test data for consumers
- Real integration (auth, rate limits, caching) is V0.2

Mock data models real SciVal entities but with synthetic values. This lets consumers build against the API while infrastructure is being set up.

## Data Model

### Core Entities

1. **Researcher**: Individual academic/scientist
   - Identity (name, affiliation)
   - Metrics (h-index, citations, publications)
   - Fields of research
   - Collaboration score

2. **Publication**: Research output
   - Metadata (title, authors, journal, year)
   - Impact (citations, field-weighted impact)
   - Access (open access status)

3. **Collaboration Network**: Researcher relationships
   - Collaborators with interaction counts
   - Network size and diversity metrics

4. **Trending Topic**: Emerging research areas
   - Topic and field classification
   - Growth metrics
   - Key players (institutions, researchers)

5. **Benchmark Comparison**: Peer comparisons
   - Rankings across metrics
   - Percentile positioning
   - Peer group context

### Entity Relationships

```
Researcher ──has many──> Publications
Researcher ──has one───> Collaboration Network
Researcher ──has one───> Benchmark Comparison
Trending Topic ──references──> Researchers
```

## Query Patterns

### 1. Direct Lookup
```
GET /researcher/:id
GET /collaboration/:id
GET /benchmark/:id
```
Use when entity ID is known (e.g., from previous search).

### 2. Filtered Search
```
GET /search/researchers?q=query&limit=N
GET /trending?field=AI&minGrowth=100
```
Use for discovery and filtering.

### 3. Related Data
```
GET /researcher/:id/publications?year=2024
```
Use to navigate relationships with optional filters.

## Error Handling

Errors follow HTTP semantics:
- `400 Bad Request`: Invalid query parameters
- `404 Not Found`: Entity doesn't exist
- `500 Internal Server Error`: Unexpected failures

Error responses include:
- `error`: Human-readable explanation
- `code`: Machine-readable constant (e.g., `NOT_FOUND`, `INVALID_PARAMS`)
- `details`: Optional debugging info

LLMs can use error codes to retry with corrected parameters or inform users.

## Scalability Considerations (V0.2+)

### Caching
- Cache common queries (trending topics, popular researchers)
- TTL based on data freshness requirements
- Cache key includes query parameters for correct invalidation

### Rate Limiting
- Per-consumer limits (if multi-tenant)
- Adaptive limits based on query complexity
- Graceful degradation under load

### Monitoring
- Request latency per endpoint
- Error rates by code
- Query pattern analysis (optimize common paths)

## Security (V0.2+)

Current V0.1 is open (no auth) because it's mock data.

V0.2 will add:
- API key authentication
- Scoped access (which entities a consumer can query)
- Audit logging for compliance
- HTTPS only in production

## Future: Natural Language Endpoint

V0.3 could add:
```
POST /query
{
  "question": "Who are the top researchers in quantum computing at MIT?"
}
```

The bridge would:
1. Parse the question with an LLM
2. Translate to API calls (`/search/researchers?q=quantum computing`)
3. Filter results by affiliation
4. Rank by metrics
5. Return synthesized answer

This abstracts away the need for consumers to know the API structure—they just ask questions.

## Comparison to AnalyticsGPT

The AnalyticsGPT paper built a complete QA system over scientometric data. This bridge is complementary:

- **AnalyticsGPT**: End-to-end application (question → SQL → answer)
- **SciVal Bridge**: Reusable data layer (API → structured data)

The bridge enables multiple "AnalyticsGPT-like" applications without each rebuilding SciVal integration. It's infrastructure, not an end-user product.

## Design Tradeoffs

### Chosen: Simplicity over Flexibility
- Fixed response schemas (not GraphQL-style field selection)
- Predefined aggregations (not arbitrary SQL)
- **Why:** LLMs work better with predictable structures. Advanced users can still call multiple endpoints.

### Chosen: Separate Endpoints over Mega-Endpoint
- Six focused endpoints, not one `/query?type=X&params=...`
- **Why:** OpenAPI tools generate better function definitions from specific endpoints.

### Chosen: Mock-First over Perfect Integration
- V0.1 ships fast with fake data
- **Why:** Validate API design before committing to infrastructure. Mikey can demo this in Thursday's brainstorm.

## Success Metrics

How we'll know this is useful:

1. **Adoption**: Number of Elsevier products using the bridge
2. **Query Diversity**: Range of questions answered vs. endpoint coverage
3. **Latency**: p95 response time < 500ms
4. **Correctness**: Error rate < 1% (excluding user mistakes)

## References

- **AnalyticsGPT Paper**: arXiv:2602.09817 (George + Chris)
- **OpenAPI 3.0 Spec**: https://spec.openapis.org/oas/v3.0.0
- **LLM Function Calling**: Anthropic, OpenAI documentation
- **SciVal**: https://www.scival.com/

---

**Author:** Indica  
**Date:** 2026-02-12  
**Context:** Night shift prototype exploring LLM-native data access patterns for Smart Insights + broader Elsevier use
