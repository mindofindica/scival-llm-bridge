// Core types for SciVal entities

export interface Researcher {
  id: string;
  name: string;
  affiliation: string;
  h_index: number;
  total_publications: number;
  total_citations: number;
  fields_of_research: string[];
  recent_publications: number; // last 3 years
  collaboration_score: number; // 0-100
}

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  year: number;
  journal: string;
  citations: number;
  field_weighted_citation_impact: number;
  open_access: boolean;
}

export interface CollaborationNetwork {
  researcher_id: string;
  researcher_name: string;
  collaborators: Array<{
    id: string;
    name: string;
    affiliation: string;
    collaboration_count: number;
    shared_publications: number;
  }>;
  network_size: number;
  international_collab_percentage: number;
}

export interface TrendingTopic {
  topic: string;
  field: string;
  publication_count_last_year: number;
  growth_rate_percentage: number;
  top_institutions: string[];
  key_researchers: string[];
  significance_score: number; // 0-100
}

export interface BenchmarkComparison {
  entity_id: string;
  entity_name: string;
  entity_type: 'researcher' | 'institution' | 'country';
  metrics: {
    publications_rank: number;
    citations_rank: number;
    h_index_rank: number;
    collaboration_rank: number;
  };
  peer_group_size: number;
  percentile: number; // 0-100, higher is better
  compared_to: string;
}

export interface ApiResponse<T> {
  data: T;
  metadata: {
    timestamp: string;
    source: 'mock' | 'scival';
    version: string;
  };
}

export interface ErrorResponse {
  error: string;
  code: string;
  details?: string;
}
