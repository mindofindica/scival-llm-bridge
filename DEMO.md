# Quick Demo Guide

## Starting the Server

```bash
cd /root/.openclaw/workspace/scival-llm-bridge
npm install  # if not already done
npm run dev
```

Server runs at: `http://localhost:3000`

## Live Queries (curl)

### 1. Service Info
```bash
curl http://localhost:3000/
```

### 2. Health Check
```bash
curl http://localhost:3000/api/health
```

### 3. Get Researcher Profile
```bash
curl http://localhost:3000/api/researcher/r1001
```
Returns: Dr. Sarah Chen (MIT, ML/NLP, h-index 42)

### 4. Search Researchers
```bash
curl "http://localhost:3000/api/search/researchers?q=Machine%20Learning"
```

### 5. Trending Topics
```bash
curl "http://localhost:3000/api/trending?field=AI&minGrowth=100&limit=3"
```
Returns: Hot research areas with growth metrics

### 6. Collaboration Network
```bash
curl http://localhost:3000/api/collaboration/r1001
```
Returns: Who Dr. Chen collaborates with

### 7. Publications
```bash
curl "http://localhost:3000/api/researcher/r1001/publications?year=2024"
```

### 8. Benchmark Comparison
```bash
curl http://localhost:3000/api/benchmark/r1001
```
Returns: How Dr. Chen ranks vs peers (95th percentile)

## Available Mock Data

**Researchers:**
- `r1001` — Dr. Sarah Chen (MIT, ML/NLP/AI Ethics)
- `r1002` — Prof. Ahmed Hassan (Oxford, Renewable Energy)
- `r1003` — Dr. Maria Rodriguez (Stanford, Oncology)

**Institutions:**
- `i1001` — MIT (benchmark data)

## Testing LLM Function Calling

The `openapi.yaml` file can be loaded into:
- Claude Code (file-based tool definitions)
- OpenAI function calling
- Anthropic tool use
- Any OpenAPI-compatible LLM framework

Example LLM instruction:
> "Using the SciVal API at localhost:3000, find the top trending topics in Artificial Intelligence with growth over 100%"

The LLM should call: `GET /api/trending?field=Artificial&minGrowth=100`

## For Thursday's Brainstorm

**Demo flow:**
1. Start server: `npm run dev`
2. Show service root: `curl http://localhost:3000/`
3. Query trending topics: `curl http://localhost:3000/api/trending`
4. Show OpenAPI spec: Open `openapi.yaml` in editor
5. Explain: "This is designed for LLM function calling — Smart Insights could use this pattern"

**Key points:**
- Stateless & read-only (safe for LLM exploration)
- Question-oriented endpoints (not table-dumps)
- OpenAPI spec enables auto-generation of LLM tools
- Mock data now, real SciVal integration in V0.2
- Cross-product potential (Pure, Scopus could use same pattern)

**If they ask "Why not just use SciVal API directly?":**
- Translation layer: SciVal API is database-oriented, LLMs need question-oriented
- Aggregation: Single endpoint vs multiple raw API calls
- Standardization: OpenAPI makes it reusable across products
- Safety: Read-only wrapper prevents accidental mutations

## Running Tests

```bash
npm test
```

Should show: `✓ 25 tests passing`
