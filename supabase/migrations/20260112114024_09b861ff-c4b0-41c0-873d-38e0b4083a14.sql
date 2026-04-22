-- Add enabled_modules to projects (JSON field)
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS enabled_modules jsonb DEFAULT '["requirements_intake", "clarifications", "requirements_functional", "requirements_nonfunctional", "test_strategy", "test_scenarios", "traceability", "exports"]'::jsonb;

-- Add needs_reapproval flag to projects
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS needs_reapproval boolean DEFAULT false;

-- Create jira_intake table for Jira ticket IDs
CREATE TABLE IF NOT EXISTS public.jira_intake (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  ticket_ids text[] NOT NULL DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid NOT NULL
);

ALTER TABLE public.jira_intake ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project members can view jira intake" ON public.jira_intake
FOR SELECT USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can create jira intake" ON public.jira_intake
FOR INSERT WITH CHECK (
  get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role])
);

CREATE POLICY "Authorized members can update jira intake" ON public.jira_intake
FOR UPDATE USING (
  get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role])
);

CREATE POLICY "Admins can delete jira intake" ON public.jira_intake
FOR DELETE USING (
  get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role])
);

-- Create out_of_scope table
CREATE TABLE IF NOT EXISTS public.out_of_scope (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  item text NOT NULL,
  reason text,
  approved_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.out_of_scope ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project members can view out of scope" ON public.out_of_scope
FOR SELECT USING (is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can create out of scope" ON public.out_of_scope
FOR INSERT WITH CHECK (
  get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role])
);

CREATE POLICY "Authorized members can update out of scope" ON public.out_of_scope
FOR UPDATE USING (
  get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role, 'qa_lead'::project_role, 'qa_engineer'::project_role, 'product_ba'::project_role])
);

CREATE POLICY "Admins can delete out of scope" ON public.out_of_scope
FOR DELETE USING (
  get_project_role(auth.uid(), project_id) = ANY (ARRAY['org_owner'::project_role, 'project_admin'::project_role])
);

-- Update clarification_status enum to add new statuses
ALTER TYPE public.clarification_status ADD VALUE IF NOT EXISTS 'pending_input';
ALTER TYPE public.clarification_status ADD VALUE IF NOT EXISTS 'closed';

-- Add new columns to clarifications table
ALTER TABLE public.clarifications ADD COLUMN IF NOT EXISTS assignee_user_id uuid;
ALTER TABLE public.clarifications ADD COLUMN IF NOT EXISTS closed_at timestamp with time zone;
ALTER TABLE public.clarifications ADD COLUMN IF NOT EXISTS is_optional boolean DEFAULT false;

-- Add new columns to test_cases table
ALTER TABLE public.test_cases ADD COLUMN IF NOT EXISTS labels text[] DEFAULT '{}';
ALTER TABLE public.test_cases ADD COLUMN IF NOT EXISTS approval_status text DEFAULT 'not_approved' CHECK (approval_status IN ('approved', 'not_approved'));
ALTER TABLE public.test_cases ADD COLUMN IF NOT EXISTS archived boolean DEFAULT false;
ALTER TABLE public.test_cases ADD COLUMN IF NOT EXISTS scenario_group_id uuid;
ALTER TABLE public.test_cases ADD COLUMN IF NOT EXISTS modified_at timestamp with time zone;
ALTER TABLE public.test_cases ADD COLUMN IF NOT EXISTS regenerated_at timestamp with time zone;

-- Rename case_type to execution_type conceptually - we keep the column but add clarity
-- The existing case_type column already has 'manual' and 'automation_ready' which matches the requirement