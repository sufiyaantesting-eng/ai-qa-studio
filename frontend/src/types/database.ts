// Note: 'developer' role is planned for future, currently in DB enum: org_owner | project_admin | qa_lead | qa_engineer | product_ba | viewer
export type ProjectRole = 'org_owner' | 'project_admin' | 'qa_lead' | 'qa_engineer' | 'product_ba' | 'viewer';
export type DomainTemplate = 'web' | 'api' | 'mobile';
export type ClarificationStatus = 'open' | 'pending_input' | 'answered' | 'closed';
export type RequirementType = 'functional' | 'non_functional';
export type PriorityLevel = 'p0' | 'p1' | 'p2';
export type ArtifactStatus = 'draft' | 'approved';
export type CaseType = 'manual' | 'automation_ready';
export type TestCaseApprovalStatus = 'approved' | 'not_approved';
export type AnalysisStatus = 'pending' | 'analyzing' | 'indexed' | 'failed';
export type SourceType = 'prd' | 'user_stories' | 'api_specs' | 'nfr_docs' | 'ui_wireframes' | 'other';
export type ChangeImpactStatus = 'pending_review' | 'reviewed' | 'dismissed';
export type Provenance = 'ai_generated' | 'human' | 'ai_edited';

export const MODULE_OPTIONS = [
  { id: 'requirements_intake', label: 'Requirements Intake' },
  { id: 'clarifications', label: 'Clarifications' },
  { id: 'requirements_functional', label: 'Requirements (Functional)' },
  { id: 'requirements_nonfunctional', label: 'Requirements (Non-Functional)' },
  { id: 'test_strategy', label: 'Test Strategy' },
  { id: 'test_scenarios', label: 'Test Scenarios/Cases' },
  { id: 'traceability', label: 'Traceability' },
  { id: 'exports', label: 'Exports' },
  { id: 'automation', label: 'Automation' },
  { id: 'execution', label: 'Execution Runs' },
  { id: 'insights', label: 'Insights & Defects' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'metrics', label: 'Metrics' },
] as const;

export type ModuleId = typeof MODULE_OPTIONS[number]['id'];

export const SOURCE_TYPE_OPTIONS = [
  { id: 'prd', label: 'PRD', description: 'Product Requirements Document' },
  { id: 'user_stories', label: 'User Stories', description: 'Agile user stories' },
  { id: 'api_specs', label: 'API Specs', description: 'API specification documents' },
  { id: 'nfr_docs', label: 'NFR Docs', description: 'Non-functional requirements' },
  { id: 'ui_wireframes', label: 'UI Wireframes', description: 'Design wireframes and mockups' },
  { id: 'other', label: 'Other', description: 'Other document types' },
] as const;

export const RISK_INDICATORS = [
  { id: 'high_risk', label: 'High Risk', color: 'destructive' },
  { id: 'missing_success_criteria', label: 'Missing Success Criteria', color: 'warning' },
  { id: 'unclear_data_rules', label: 'Unclear Data Rules', color: 'warning' },
  { id: 'complex_integration', label: 'Complex Integration', color: 'secondary' },
  { id: 'security_sensitive', label: 'Security Sensitive', color: 'destructive' },
  { id: 'performance_critical', label: 'Performance Critical', color: 'warning' },
] as const;

export interface Org {
  id: string;
  name: string;
  created_at: string;
}

export interface OrgMember {
  id: string;
  org_id: string;
  user_id: string;
  role: ProjectRole;
  created_at: string;
}

export interface Project {
  id: string;
  org_id: string;
  name: string;
  description: string | null;
  domain_template: DomainTemplate;
  test_stack: string | null;
  created_by: string;
  created_at: string;
  enabled_modules: ModuleId[] | null;
  needs_reapproval: boolean;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: ProjectRole;
  created_at: string;
  member_id: string | null;
  profiles?: {
    username: string | null;
    display_name: string | null;
  } | null;
}

export interface SourceFile {
  id: string;
  project_id: string;
  filename: string;
  storage_path: string;
  file_type: string | null;
  version: number;
  uploaded_at: string;
  uploaded_by: string;
  analysis_status: AnalysisStatus;
  source_type: SourceType;
  parsed_content: Record<string, unknown> | null;
  indexed_at: string | null;
}

export interface JiraIntake {
  id: string;
  project_id: string;
  ticket_ids: string[];
  created_at: string;
  created_by: string;
}

export interface Clarification {
  id: string;
  project_id: string;
  question: string;
  answer: string | null;
  status: ClarificationStatus;
  module_tag: string | null;
  created_at: string;
  updated_at: string;
  assignee_user_id: string | null;
  closed_at: string | null;
  is_optional: boolean;
}

export interface AcceptanceCriterion {
  id: string;
  requirement_id: string;
  project_id: string;
  criterion: string;
  source_clarification_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Assumption {
  id: string;
  project_id: string;
  assumption: string;
  source_clarification_id: string | null;
  validated: boolean;
  created_at: string;
}

export interface Requirement {
  id: string;
  project_id: string;
  req_type: RequirementType;
  title: string;
  description: string | null;
  source_ref: string | null;
  priority: PriorityLevel;
  status: ArtifactStatus;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  risk_indicators: string[];
  testability_score: number | null;
  selected_for_generation: boolean;
  clarification_source_id: string | null;
}

export interface OutOfScope {
  id: string;
  project_id: string;
  item: string;
  reason: string | null;
  approved_by: string | null;
  created_at: string;
  source_requirement_id: string | null;
  source_clarification_id: string | null;
}

export interface StrategyDoc {
  id: string;
  project_id: string;
  content_md: string | null;
  status: ArtifactStatus;
  created_at: string;
  updated_at: string;
  template_type: DomainTemplate;
  defect_management_md: string | null;
  reporting_cadence_md: string | null;
  ci_gating_rules_md: string | null;
  high_risk_modules: string[] | null;
}

export interface TestScenario {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  capability: string | null;
  bdd_gherkin: string | null;
  priority: PriorityLevel;
  created_at: string;
  updated_at: string;
}

export interface TestCase {
  id: string;
  project_id: string;
  title: string;
  preconditions: string | null;
  steps_md: string | null;
  expected_result: string | null;
  case_type: CaseType;
  priority: PriorityLevel;
  suite: string | null;
  created_at: string;
  updated_at: string;
  labels: string[] | null;
  approval_status: TestCaseApprovalStatus;
  archived: boolean;
  scenario_group_id: string | null;
  modified_at: string | null;
  regenerated_at: string | null;
  bdd_gherkin: string | null;
  provenance: Provenance;
}

export interface ReqCaseLink {
  id: string;
  requirement_id: string;
  test_case_id: string;
}

export interface AuditEvent {
  id: string;
  project_id: string;
  actor_user_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface ChangeImpactEvent {
  id: string;
  project_id: string;
  source_file_id: string | null;
  change_type: string;
  affected_requirements: string[];
  affected_test_cases: string[];
  status: ChangeImpactStatus;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
}

export interface ProjectMetric {
  id: string;
  project_id: string;
  metric_type: string;
  metric_value: number | null;
  metadata: Record<string, unknown> | null;
  recorded_at: string;
}

export interface ProjectWithOrg extends Project {
  orgs: Org;
}

export interface ProjectMemberWithUser extends ProjectMember {
  user_email?: string;
}
