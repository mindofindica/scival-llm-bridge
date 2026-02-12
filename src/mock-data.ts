import { Researcher, Publication, CollaborationNetwork, TrendingTopic, BenchmarkComparison } from './types';

// Mock data simulating realistic SciVal responses

export const mockResearchers: Record<string, Researcher> = {
  'r1001': {
    id: 'r1001',
    name: 'Dr. Sarah Chen',
    affiliation: 'MIT - Computer Science',
    h_index: 42,
    total_publications: 87,
    total_citations: 3420,
    fields_of_research: ['Machine Learning', 'Natural Language Processing', 'AI Ethics'],
    recent_publications: 18,
    collaboration_score: 78
  },
  'r1002': {
    id: 'r1002',
    name: 'Prof. Ahmed Hassan',
    affiliation: 'Oxford University - Engineering',
    h_index: 38,
    total_publications: 102,
    total_citations: 2890,
    fields_of_research: ['Renewable Energy', 'Materials Science', 'Nanotechnology'],
    recent_publications: 12,
    collaboration_score: 65
  },
  'r1003': {
    id: 'r1003',
    name: 'Dr. Maria Rodriguez',
    affiliation: 'Stanford University - Medicine',
    h_index: 51,
    total_publications: 134,
    total_citations: 5670,
    fields_of_research: ['Oncology', 'Immunotherapy', 'Clinical Trials'],
    recent_publications: 22,
    collaboration_score: 82
  }
};

export const mockPublications: Publication[] = [
  {
    id: 'p2001',
    title: 'Transformer Models for Biomedical Text Mining: A Comprehensive Review',
    authors: ['Sarah Chen', 'John Doe', 'Jane Smith'],
    year: 2024,
    journal: 'Nature Machine Intelligence',
    citations: 156,
    field_weighted_citation_impact: 2.8,
    open_access: true
  },
  {
    id: 'p2002',
    title: 'Perovskite Solar Cells: Recent Advances in Efficiency and Stability',
    authors: ['Ahmed Hassan', 'Li Wei', 'Emma Johnson'],
    year: 2023,
    journal: 'Advanced Energy Materials',
    citations: 203,
    field_weighted_citation_impact: 3.2,
    open_access: false
  },
  {
    id: 'p2003',
    title: 'CAR-T Cell Therapy for Solid Tumors: Current Challenges and Future Directions',
    authors: ['Maria Rodriguez', 'David Park', 'Sophie Laurent'],
    year: 2024,
    journal: 'Cell',
    citations: 89,
    field_weighted_citation_impact: 4.1,
    open_access: true
  }
];

export const mockCollaborationNetworks: Record<string, CollaborationNetwork> = {
  'r1001': {
    researcher_id: 'r1001',
    researcher_name: 'Dr. Sarah Chen',
    collaborators: [
      {
        id: 'r2001',
        name: 'Dr. John Doe',
        affiliation: 'Stanford University',
        collaboration_count: 12,
        shared_publications: 8
      },
      {
        id: 'r2002',
        name: 'Dr. Jane Smith',
        affiliation: 'Cambridge University',
        collaboration_count: 7,
        shared_publications: 5
      },
      {
        id: 'r2003',
        name: 'Prof. Li Wei',
        affiliation: 'Tsinghua University',
        collaboration_count: 5,
        shared_publications: 4
      }
    ],
    network_size: 34,
    international_collab_percentage: 67
  }
};

export const mockTrendingTopics: TrendingTopic[] = [
  {
    topic: 'Large Language Models for Scientific Discovery',
    field: 'Artificial Intelligence',
    publication_count_last_year: 847,
    growth_rate_percentage: 156,
    top_institutions: ['MIT', 'Stanford', 'DeepMind', 'OpenAI'],
    key_researchers: ['Sarah Chen', 'Andrew Ng', 'Yann LeCun'],
    significance_score: 94
  },
  {
    topic: 'CRISPR Gene Editing in Cancer Treatment',
    field: 'Biomedicine',
    publication_count_last_year: 623,
    growth_rate_percentage: 89,
    top_institutions: ['Harvard Medical', 'UCSF', 'Broad Institute'],
    key_researchers: ['Maria Rodriguez', 'Jennifer Doudna', 'Feng Zhang'],
    significance_score: 91
  },
  {
    topic: 'Quantum Computing for Drug Discovery',
    field: 'Computational Chemistry',
    publication_count_last_year: 312,
    growth_rate_percentage: 178,
    top_institutions: ['IBM Research', 'Google Quantum AI', 'Oxford'],
    key_researchers: ['John Preskill', 'Scott Aaronson'],
    significance_score: 87
  }
];

export const mockBenchmarks: Record<string, BenchmarkComparison> = {
  'r1001': {
    entity_id: 'r1001',
    entity_name: 'Dr. Sarah Chen',
    entity_type: 'researcher',
    metrics: {
      publications_rank: 234,
      citations_rank: 189,
      h_index_rank: 156,
      collaboration_rank: 98
    },
    peer_group_size: 5000,
    percentile: 95,
    compared_to: 'Computer Science researchers worldwide'
  },
  'i1001': {
    entity_id: 'i1001',
    entity_name: 'MIT',
    entity_type: 'institution',
    metrics: {
      publications_rank: 3,
      citations_rank: 2,
      h_index_rank: 1,
      collaboration_rank: 8
    },
    peer_group_size: 500,
    percentile: 99,
    compared_to: 'Top universities globally'
  }
};
