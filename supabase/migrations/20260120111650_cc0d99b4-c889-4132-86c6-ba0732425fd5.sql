-- Create acceptance_criteria table linked to requirements
CREATE TABLE public.acceptance_criteria (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requirement_id UUID NOT NULL REFERENCES public.requirements(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  criterion TEXT NOT NULL,
  source_clarification_id UUID REFERENCES public.clarifications(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on acceptance_criteria
ALTER TABLE public.acceptance_criteria ENABLE ROW LEVEL SECURITY;

-- RLS Policies for acceptance_criteria
CREATE POLICY "Project members can view acceptance criteria"
ON public.acceptance_criteria FOR SELECT
USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can create acceptance criteria"
ON public.acceptance_criteria FOR INSERT
WITH CHECK (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role]));

CREATE POLICY "Authorized members can update acceptance criteria"
ON public.acceptance_criteria FOR UPDATE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role]));

CREATE POLICY "Admins can delete acceptance criteria"
ON public.acceptance_criteria FOR DELETE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role]));

-- Create assumptions table
CREATE TABLE public.assumptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  assumption TEXT NOT NULL,
  source_clarification_id UUID REFERENCES public.clarifications(id) ON DELETE SET NULL,
  validated BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on assumptions
ALTER TABLE public.assumptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for assumptions
CREATE POLICY "Project members can view assumptions"
ON public.assumptions FOR SELECT
USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can create assumptions"
ON public.assumptions FOR INSERT
WITH CHECK (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role]));

CREATE POLICY "Authorized members can update assumptions"
ON public.assumptions FOR UPDATE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role]));

CREATE POLICY "Admins can delete assumptions"
ON public.assumptions FOR DELETE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role]));

-- Create test_scenarios table (scenario layer that maps to multiple test cases)
CREATE TABLE public.test_scenarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  capability TEXT,
  bdd_gherkin TEXT,
  priority TEXT NOT NULL DEFAULT 'p1',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on test_scenarios
ALTER TABLE public.test_scenarios ENABLE ROW LEVEL SECURITY;

-- RLS Policies for test_scenarios
CREATE POLICY "Project members can view test scenarios"
ON public.test_scenarios FOR SELECT
USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "QA roles can create test scenarios"
ON public.test_scenarios FOR INSERT
WITH CHECK (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role]));

CREATE POLICY "QA roles can update test scenarios"
ON public.test_scenarios FOR UPDATE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role]));

CREATE POLICY "Admins can delete test scenarios"
ON public.test_scenarios FOR DELETE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role]));

-- Add scenario_group_id FK constraint to test_cases (column already exists)
-- Add new columns to source_files for analysis status
ALTER TABLE public.source_files
ADD COLUMN analysis_status TEXT DEFAULT 'pending',
ADD COLUMN source_type TEXT DEFAULT 'prd',
ADD COLUMN parsed_content JSONB,
ADD COLUMN indexed_at TIMESTAMP WITH TIME ZONE;

-- Add new columns to requirements for risk/testability and selection
ALTER TABLE public.requirements
ADD COLUMN risk_indicators TEXT[] DEFAULT '{}',
ADD COLUMN testability_score INTEGER,
ADD COLUMN selected_for_generation BOOLEAN DEFAULT true,
ADD COLUMN clarification_source_id UUID REFERENCES public.clarifications(id) ON DELETE SET NULL;

-- Add linkage column to out_of_scope
ALTER TABLE public.out_of_scope
ADD COLUMN source_requirement_id UUID REFERENCES public.requirements(id) ON DELETE SET NULL,
ADD COLUMN source_clarification_id UUID REFERENCES public.clarifications(id) ON DELETE SET NULL;

-- Add strategy template type and extra sections
ALTER TABLE public.strategy_docs
ADD COLUMN template_type TEXT DEFAULT 'web',
ADD COLUMN defect_management_md TEXT,
ADD COLUMN reporting_cadence_md TEXT,
ADD COLUMN ci_gating_rules_md TEXT,
ADD COLUMN high_risk_modules TEXT[];

-- Add BDD format and provenance to test_cases
ALTER TABLE public.test_cases
ADD COLUMN bdd_gherkin TEXT,
ADD COLUMN provenance TEXT DEFAULT 'human';

-- Create change_impact_events table for tracking requirement changes
CREATE TABLE public.change_impact_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  source_file_id UUID REFERENCES public.source_files(id) ON DELETE SET NULL,
  change_type TEXT NOT NULL,
  affected_requirements UUID[] DEFAULT '{}',
  affected_test_cases UUID[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending_review',
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on change_impact_events
ALTER TABLE public.change_impact_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for change_impact_events
CREATE POLICY "Project members can view change impact events"
ON public.change_impact_events FOR SELECT
USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "System can create change impact events"
ON public.change_impact_events FOR INSERT
WITH CHECK (is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can update change impact events"
ON public.change_impact_events FOR UPDATE
USING (get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role]));

-- Create project_metrics table for tracking KPIs
CREATE TABLE public.project_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL,
  metric_value NUMERIC,
  metadata JSONB,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on project_metrics
ALTER TABLE public.project_metrics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for project_metrics
CREATE POLICY "Project members can view project metrics"
ON public.project_metrics FOR SELECT
USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "System can create project metrics"
ON public.project_metrics FOR INSERT
WITH CHECK (is_project_member(auth.uid(), project_id));

-- Add developer role is already available in project_role enum

-- Create triggers for updated_at timestamps
CREATE TRIGGER update_acceptance_criteria_updated_at
BEFORE UPDATE ON public.acceptance_criteria
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_test_scenarios_updated_at
BEFORE UPDATE ON public.test_scenarios
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();