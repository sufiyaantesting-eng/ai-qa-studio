-- Create enums for roles and statuses
CREATE TYPE public.project_role AS ENUM ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer', 'product_ba', 'viewer');
CREATE TYPE public.domain_template AS ENUM ('web', 'api', 'mobile');
CREATE TYPE public.clarification_status AS ENUM ('open', 'answered');
CREATE TYPE public.requirement_type AS ENUM ('functional', 'non_functional');
CREATE TYPE public.priority_level AS ENUM ('p0', 'p1', 'p2');
CREATE TYPE public.artifact_status AS ENUM ('draft', 'approved');
CREATE TYPE public.case_type AS ENUM ('manual', 'automation_ready');

-- Organizations table
CREATE TABLE public.orgs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Organization members (links users to orgs with roles)
CREATE TABLE public.org_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.orgs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role project_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(org_id, user_id)
);

-- Projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  domain_template domain_template NOT NULL DEFAULT 'web',
  test_stack TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Project members (per-project roles)
CREATE TABLE public.project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role project_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- Source files (PRD uploads)
CREATE TABLE public.source_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  file_type TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  uploaded_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Clarifications
CREATE TABLE public.clarifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT,
  status clarification_status NOT NULL DEFAULT 'open',
  module_tag TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Requirements
CREATE TABLE public.requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  req_type requirement_type NOT NULL DEFAULT 'functional',
  title TEXT NOT NULL,
  description TEXT,
  source_ref TEXT,
  priority priority_level NOT NULL DEFAULT 'p1',
  status artifact_status NOT NULL DEFAULT 'draft',
  tags TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Strategy documents
CREATE TABLE public.strategy_docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  content_md TEXT,
  status artifact_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id)
);

-- Test cases
CREATE TABLE public.test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  preconditions TEXT,
  steps_md TEXT,
  expected_result TEXT,
  case_type case_type NOT NULL DEFAULT 'manual',
  priority priority_level NOT NULL DEFAULT 'p1',
  suite TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Requirement-Case links (traceability)
CREATE TABLE public.req_case_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id UUID NOT NULL REFERENCES public.requirements(id) ON DELETE CASCADE,
  test_case_id UUID NOT NULL REFERENCES public.test_cases(id) ON DELETE CASCADE,
  UNIQUE(requirement_id, test_case_id)
);

-- Audit events
CREATE TABLE public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  actor_user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clarifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.req_case_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

-- Security definer function to check project membership
CREATE OR REPLACE FUNCTION public.is_project_member(_user_id UUID, _project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members
    WHERE user_id = _user_id AND project_id = _project_id
  )
$$;

-- Security definer function to check project role
CREATE OR REPLACE FUNCTION public.get_project_role(_user_id UUID, _project_id UUID)
RETURNS project_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.project_members
  WHERE user_id = _user_id AND project_id = _project_id
  LIMIT 1
$$;

-- Security definer function to check org membership
CREATE OR REPLACE FUNCTION public.is_org_member(_user_id UUID, _org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.org_members
    WHERE user_id = _user_id AND org_id = _org_id
  )
$$;

-- Security definer function to get org role
CREATE OR REPLACE FUNCTION public.get_org_role(_user_id UUID, _org_id UUID)
RETURNS project_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.org_members
  WHERE user_id = _user_id AND org_id = _org_id
  LIMIT 1
$$;

-- RLS Policies for orgs
CREATE POLICY "Users can view orgs they belong to"
ON public.orgs FOR SELECT
USING (public.is_org_member(auth.uid(), id));

CREATE POLICY "Users can create orgs"
ON public.orgs FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Org owners can update their orgs"
ON public.orgs FOR UPDATE
USING (public.get_org_role(auth.uid(), id) = 'org_owner');

-- RLS Policies for org_members
CREATE POLICY "Users can view org members of their orgs"
ON public.org_members FOR SELECT
USING (public.is_org_member(auth.uid(), org_id));

CREATE POLICY "Org owners can manage members"
ON public.org_members FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL AND (
    user_id = auth.uid() OR
    public.get_org_role(auth.uid(), org_id) = 'org_owner'
  )
);

CREATE POLICY "Org owners can update members"
ON public.org_members FOR UPDATE
USING (public.get_org_role(auth.uid(), org_id) = 'org_owner');

CREATE POLICY "Org owners can delete members"
ON public.org_members FOR DELETE
USING (public.get_org_role(auth.uid(), org_id) = 'org_owner');

-- RLS Policies for projects
CREATE POLICY "Users can view projects they are members of"
ON public.projects FOR SELECT
USING (public.is_project_member(auth.uid(), id) OR public.is_org_member(auth.uid(), org_id));

CREATE POLICY "Org members can create projects"
ON public.projects FOR INSERT
WITH CHECK (public.is_org_member(auth.uid(), org_id));

CREATE POLICY "Project admins can update projects"
ON public.projects FOR UPDATE
USING (
  public.get_project_role(auth.uid(), id) IN ('org_owner', 'project_admin') OR
  public.get_org_role(auth.uid(), org_id) = 'org_owner'
);

CREATE POLICY "Project admins can delete projects"
ON public.projects FOR DELETE
USING (
  public.get_project_role(auth.uid(), id) IN ('org_owner', 'project_admin') OR
  public.get_org_role(auth.uid(), org_id) = 'org_owner'
);

-- RLS Policies for project_members
CREATE POLICY "Users can view project members"
ON public.project_members FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Admins can add project members"
ON public.project_members FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL AND (
    user_id = auth.uid() OR
    public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin')
  )
);

CREATE POLICY "Admins can update project members"
ON public.project_members FOR UPDATE
USING (public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin'));

CREATE POLICY "Admins can delete project members"
ON public.project_members FOR DELETE
USING (public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin'));

-- RLS Policies for source_files
CREATE POLICY "Project members can view source files"
ON public.source_files FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members can upload source files"
ON public.source_files FOR INSERT
WITH CHECK (
  public.is_project_member(auth.uid(), project_id) AND
  public.get_project_role(auth.uid(), project_id) NOT IN ('viewer')
);

CREATE POLICY "Project members can update source files"
ON public.source_files FOR UPDATE
USING (
  public.is_project_member(auth.uid(), project_id) AND
  public.get_project_role(auth.uid(), project_id) NOT IN ('viewer')
);

CREATE POLICY "Admins can delete source files"
ON public.source_files FOR DELETE
USING (public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin'));

-- RLS Policies for clarifications
CREATE POLICY "Project members can view clarifications"
ON public.clarifications FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can create clarifications"
ON public.clarifications FOR INSERT
WITH CHECK (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer', 'product_ba')
);

CREATE POLICY "Authorized members can update clarifications"
ON public.clarifications FOR UPDATE
USING (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer', 'product_ba')
);

CREATE POLICY "Admins can delete clarifications"
ON public.clarifications FOR DELETE
USING (public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin'));

-- RLS Policies for requirements
CREATE POLICY "Project members can view requirements"
ON public.requirements FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Authorized members can create requirements"
ON public.requirements FOR INSERT
WITH CHECK (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer', 'product_ba')
);

CREATE POLICY "Authorized members can update requirements"
ON public.requirements FOR UPDATE
USING (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer', 'product_ba')
);

CREATE POLICY "Admins can delete requirements"
ON public.requirements FOR DELETE
USING (public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin'));

-- RLS Policies for strategy_docs
CREATE POLICY "Project members can view strategy"
ON public.strategy_docs FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "QA leads and above can create strategy"
ON public.strategy_docs FOR INSERT
WITH CHECK (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead')
);

CREATE POLICY "QA leads and above can update strategy"
ON public.strategy_docs FOR UPDATE
USING (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead')
);

-- RLS Policies for test_cases
CREATE POLICY "Project members can view test cases"
ON public.test_cases FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "QA roles can create test cases"
ON public.test_cases FOR INSERT
WITH CHECK (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer')
);

CREATE POLICY "QA roles can update test cases"
ON public.test_cases FOR UPDATE
USING (
  public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer')
);

CREATE POLICY "Admins can delete test cases"
ON public.test_cases FOR DELETE
USING (public.get_project_role(auth.uid(), project_id) IN ('org_owner', 'project_admin'));

-- RLS Policies for req_case_links
CREATE POLICY "Project members can view links"
ON public.req_case_links FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.requirements r
    WHERE r.id = requirement_id AND public.is_project_member(auth.uid(), r.project_id)
  )
);

CREATE POLICY "QA roles can create links"
ON public.req_case_links FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.requirements r
    WHERE r.id = requirement_id AND public.get_project_role(auth.uid(), r.project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer')
  )
);

CREATE POLICY "QA roles can delete links"
ON public.req_case_links FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.requirements r
    WHERE r.id = requirement_id AND public.get_project_role(auth.uid(), r.project_id) IN ('org_owner', 'project_admin', 'qa_lead', 'qa_engineer')
  )
);

-- RLS Policies for audit_events
CREATE POLICY "Project members can view audit events"
ON public.audit_events FOR SELECT
USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "All project members can create audit events"
ON public.audit_events FOR INSERT
WITH CHECK (public.is_project_member(auth.uid(), project_id) AND actor_user_id = auth.uid());

-- Create storage bucket for source files
INSERT INTO storage.buckets (id, name, public) VALUES ('source-files', 'source-files', false);

-- Storage policies
CREATE POLICY "Project members can view files"
ON storage.objects FOR SELECT
USING (bucket_id = 'source-files' AND auth.uid() IS NOT NULL);

CREATE POLICY "Project members can upload files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'source-files' AND auth.uid() IS NOT NULL);

CREATE POLICY "Project members can delete files"
ON storage.objects FOR DELETE
USING (bucket_id = 'source-files' AND auth.uid() IS NOT NULL);

-- Create indexes for performance
CREATE INDEX idx_org_members_user_id ON public.org_members(user_id);
CREATE INDEX idx_org_members_org_id ON public.org_members(org_id);
CREATE INDEX idx_project_members_user_id ON public.project_members(user_id);
CREATE INDEX idx_project_members_project_id ON public.project_members(project_id);
CREATE INDEX idx_projects_org_id ON public.projects(org_id);
CREATE INDEX idx_source_files_project_id ON public.source_files(project_id);
CREATE INDEX idx_clarifications_project_id ON public.clarifications(project_id);
CREATE INDEX idx_requirements_project_id ON public.requirements(project_id);
CREATE INDEX idx_test_cases_project_id ON public.test_cases(project_id);
CREATE INDEX idx_audit_events_project_id ON public.audit_events(project_id);
CREATE INDEX idx_audit_events_created_at ON public.audit_events(created_at DESC);

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_clarifications_updated_at BEFORE UPDATE ON public.clarifications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_requirements_updated_at BEFORE UPDATE ON public.requirements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_strategy_docs_updated_at BEFORE UPDATE ON public.strategy_docs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_test_cases_updated_at BEFORE UPDATE ON public.test_cases FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();