import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type {
  SourceFile,
  Clarification,
  Requirement,
  StrategyDoc,
  TestCase,
  ReqCaseLink,
  AuditEvent,
  ClarificationStatus,
  RequirementType,
  PriorityLevel,
  ArtifactStatus,
  CaseType,
  ProjectMember,
  ProjectRole,
  JiraIntake,
  OutOfScope,
  TestCaseApprovalStatus,
} from '@/types/database';

// Source Files
export function useSourceFiles(projectId: string | undefined) {
  return useQuery({
    queryKey: ['source-files', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('source_files')
        .select('*')
        .eq('project_id', projectId)
        .order('uploaded_at', { ascending: false });
      if (error) throw error;
      return data as SourceFile[];
    },
    enabled: !!projectId,
  });
}

export function useUploadSourceFile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ projectId, file, version, sourceType }: { projectId: string; file: File; version?: number; sourceType?: string }) => {
      if (!user) throw new Error('Not authenticated');

      const storagePath = `${projectId}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('source-files')
        .upload(storagePath, file);

      if (uploadError) throw uploadError;

      const { data, error } = await supabase
        .from('source_files')
        .insert({
          project_id: projectId,
          filename: file.name,
          storage_path: storagePath,
          file_type: file.type,
          uploaded_by: user.id,
          version: version || 1,
          source_type: sourceType || 'prd',
        })
        .select()
        .single();

      if (error) throw error;

      // Create audit event
      await supabase.from('audit_events').insert({
        project_id: projectId,
        actor_user_id: user.id,
        action: 'uploaded',
        entity_type: 'source_file',
        entity_id: data.id,
        metadata: { filename: file.name, version: version || 1 },
      });

      return data as SourceFile;
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['source-files', projectId] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', projectId] });
    },
  });
}

// Jira Intake
export function useJiraIntake(projectId: string | undefined) {
  return useQuery({
    queryKey: ['jira-intake', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('jira_intake')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as JiraIntake[];
    },
    enabled: !!projectId,
  });
}

export function useCreateJiraIntake() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ projectId, ticketIds }: { projectId: string; ticketIds: string[] }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('jira_intake')
        .insert({
          project_id: projectId,
          ticket_ids: ticketIds,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from('audit_events').insert({
        project_id: projectId,
        actor_user_id: user.id,
        action: 'imported',
        entity_type: 'jira_tickets',
        metadata: { count: ticketIds.length },
      });

      return data as JiraIntake;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['jira-intake', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

export function useDeleteJiraIntake() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('jira_intake').delete().eq('id', id);
      if (error) throw error;
      return projectId;
    },
    onSuccess: (projectId) => {
      queryClient.invalidateQueries({ queryKey: ['jira-intake', projectId] });
    },
  });
}

// Out of Scope
export function useOutOfScope(projectId: string | undefined) {
  return useQuery({
    queryKey: ['out-of-scope', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('out_of_scope')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as OutOfScope[];
    },
    enabled: !!projectId,
  });
}

export function useCreateOutOfScope() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ projectId, item, reason }: { projectId: string; item: string; reason?: string }) => {
      const { data, error } = await supabase
        .from('out_of_scope')
        .insert({
          project_id: projectId,
          item,
          reason,
        })
        .select()
        .single();

      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'out_of_scope',
          entity_id: data.id,
        });
      }

      return data as OutOfScope;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['out-of-scope', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

export function useDeleteOutOfScope() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('out_of_scope').delete().eq('id', id);
      if (error) throw error;
      return projectId;
    },
    onSuccess: (projectId) => {
      queryClient.invalidateQueries({ queryKey: ['out-of-scope', projectId] });
    },
  });
}

// Clarifications
export function useClarifications(projectId: string | undefined) {
  return useQuery({
    queryKey: ['clarifications', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('clarifications')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Clarification[];
    },
    enabled: !!projectId,
  });
}

export function useCreateClarification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      question: string;
      module_tag?: string;
      is_optional?: boolean;
    }) => {
      const { data: clarification, error } = await supabase
        .from('clarifications')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'clarification',
          entity_id: clarification.id,
        });
      }

      return clarification as Clarification;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clarifications', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

export function useUpdateClarification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      updates,
    }: {
      id: string;
      projectId?: string;
      updates: { 
        answer?: string; 
        status?: ClarificationStatus; 
        module_tag?: string;
        assignee_user_id?: string | null;
        is_optional?: boolean;
        closed_at?: string | null;
      };
    }) => {
      const { data, error } = await supabase
        .from('clarifications')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      // Log assignment changes
      if (user && updates.assignee_user_id !== undefined && projectId) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'assigned',
          entity_type: 'clarification',
          entity_id: id,
        });
      }

      // Log close actions
      if (user && updates.status === 'closed' && projectId) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'closed',
          entity_type: 'clarification',
          entity_id: id,
        });
      }

      return data as Clarification;
    },
    onSuccess: (data) => {
      // Immediately invalidate to refresh counts
      queryClient.invalidateQueries({ queryKey: ['clarifications', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
      // Force refetch to ensure UI updates
      queryClient.refetchQueries({ queryKey: ['clarifications', data.project_id] });
    },
  });
}

// Requirements
export function useRequirements(projectId: string | undefined) {
  return useQuery({
    queryKey: ['requirements', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('requirements')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Requirement[];
    },
    enabled: !!projectId,
  });
}

export function useCreateRequirement() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      req_type: RequirementType;
      title: string;
      description?: string;
      source_ref?: string;
      priority: PriorityLevel;
      tags?: string[];
    }) => {
      const { data: requirement, error } = await supabase
        .from('requirements')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'requirement',
          entity_id: requirement.id,
        });
      }

      return requirement as Requirement;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['requirements', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

export function useUpdateRequirement() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      updates,
    }: {
      id: string;
      projectId: string;
      updates: Partial<Requirement>;
    }) => {
      const { data, error } = await supabase
        .from('requirements')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      if (user && updates.status === 'approved') {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'approved',
          entity_type: 'requirement',
          entity_id: id,
        });
      }

      if (user && updates.status === 'draft') {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'unapproved',
          entity_type: 'requirement',
          entity_id: id,
        });
      }

      return data as Requirement;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['requirements', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

// Strategy
export function useStrategy(projectId: string | undefined) {
  return useQuery({
    queryKey: ['strategy', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data, error } = await supabase
        .from('strategy_docs')
        .select('*')
        .eq('project_id', projectId)
        .maybeSingle();
      if (error) throw error;
      return data as StrategyDoc | null;
    },
    enabled: !!projectId,
  });
}

export function useUpsertStrategy() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      projectId,
      content_md,
      status,
    }: {
      projectId: string;
      content_md: string;
      status?: ArtifactStatus;
    }) => {
      const { data: existing } = await supabase
        .from('strategy_docs')
        .select('id')
        .eq('project_id', projectId)
        .maybeSingle();

      let result;
      if (existing) {
        const { data, error } = await supabase
          .from('strategy_docs')
          .update({ content_md, ...(status && { status }) })
          .eq('id', existing.id)
          .select()
          .single();
        if (error) throw error;
        result = data;
      } else {
        const { data, error } = await supabase
          .from('strategy_docs')
          .insert({ project_id: projectId, content_md, status: status || 'draft' })
          .select()
          .single();
        if (error) throw error;
        result = data;
      }

      if (user && status === 'approved') {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'approved',
          entity_type: 'strategy',
          entity_id: result.id,
        });
      }

      return result as StrategyDoc;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['strategy', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

// Test Cases
export function useTestCases(projectId: string | undefined, includeArchived = false) {
  return useQuery({
    queryKey: ['test-cases', projectId, includeArchived],
    queryFn: async () => {
      if (!projectId) return [];
      let query = supabase
        .from('test_cases')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      
      if (!includeArchived) {
        query = query.eq('archived', false);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as TestCase[];
    },
    enabled: !!projectId,
  });
}

export function useCreateTestCase() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      title: string;
      preconditions?: string;
      steps_md?: string;
      expected_result?: string;
      case_type: CaseType;
      priority: PriorityLevel;
      suite?: string;
      labels?: string[];
    }) => {
      const { data: testCase, error } = await supabase
        .from('test_cases')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'test_case',
          entity_id: testCase.id,
        });
      }

      return testCase as TestCase;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['test-cases', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

export function useUpdateTestCase() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      updates,
    }: {
      id: string;
      projectId?: string;
      updates: Partial<TestCase>;
    }) => {
      // Add modified_at timestamp
      const updatesWithTimestamp = {
        ...updates,
        modified_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('test_cases')
        .update(updatesWithTimestamp)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      // Log approval changes
      if (user && updates.approval_status === 'approved' && projectId) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'approved',
          entity_type: 'test_case',
          entity_id: id,
        });
      }

      if (user && updates.approval_status === 'not_approved' && projectId) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'unapproved',
          entity_type: 'test_case',
          entity_id: id,
        });
      }

      // Log archive actions
      if (user && updates.archived === true && projectId) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: 'archived',
          entity_type: 'test_case',
          entity_id: id,
        });
      }

      return data as TestCase;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['test-cases', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

// Traceability Links
export function useReqCaseLinks(projectId: string | undefined) {
  return useQuery({
    queryKey: ['req-case-links', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data: requirements } = await supabase
        .from('requirements')
        .select('id')
        .eq('project_id', projectId);

      if (!requirements?.length) return [];

      const reqIds = requirements.map((r) => r.id);
      const { data, error } = await supabase
        .from('req_case_links')
        .select('*')
        .in('requirement_id', reqIds);

      if (error) throw error;
      return data as ReqCaseLink[];
    },
    enabled: !!projectId,
  });
}

export function useCreateReqCaseLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { requirement_id: string; test_case_id: string }) => {
      const { data: link, error } = await supabase
        .from('req_case_links')
        .insert(data)
        .select()
        .single();
      if (error) throw error;
      return link as ReqCaseLink;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['req-case-links'] });
    },
  });
}

export function useDeleteReqCaseLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('req_case_links').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['req-case-links'] });
    },
  });
}

// Audit Events
export function useAuditEvents(projectId: string | undefined) {
  return useQuery({
    queryKey: ['audit-events', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('audit_events')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as AuditEvent[];
    },
    enabled: !!projectId,
  });
}

export function useCreateAuditEvent() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (params: {
      project_id: string;
      action: string;
      entity_type: string;
      entity_id?: string;
      metadata?: Record<string, unknown>;
    }) => {
      if (!user) throw new Error('Not authenticated');
      
      const insertData = {
        project_id: params.project_id,
        action: params.action,
        entity_type: params.entity_type,
        actor_user_id: user.id,
        ...(params.entity_id && { entity_id: params.entity_id }),
        ...(params.metadata && { metadata: params.metadata as any }),
      };
      
      const { data: event, error } = await supabase
        .from('audit_events')
        .insert(insertData)
        .select()
        .single();
      if (error) throw error;
      return event as AuditEvent;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['audit-events', data.project_id] });
    },
  });
}

// Project Members
export function useProjectMembers(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-members', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      
      // First fetch project members
      const { data: members, error: membersError } = await supabase
        .from('project_members')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (membersError) throw membersError;
      if (!members || members.length === 0) return [];
      
      // Then fetch profiles for all member user_ids
      const userIds = members.map(m => m.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, username, display_name')
        .in('user_id', userIds);
      if (profilesError) throw profilesError;
      
      // Create a map for quick lookup
      const profilesMap = new Map(
        (profiles || []).map(p => [p.user_id, { username: p.username, display_name: p.display_name }])
      );
      
      // Merge profiles into members
      const membersWithProfiles = members.map(member => ({
        ...member,
        profiles: profilesMap.get(member.user_id) || null,
      }));
      
      return membersWithProfiles as ProjectMember[];
    },
    enabled: !!projectId,
  });
}

export function useAddProjectMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      user_id: string; // This can be username or UUID
      role: ProjectRole;
    }) => {
      // First, try to look up user_id by username
      let resolvedUserId = data.user_id;
      
      // Check if it's not a UUID format (simple alphanumeric username)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(data.user_id)) {
        // Look up user_id by username using the database function
        const { data: userId, error: lookupError } = await supabase
          .rpc('get_user_id_by_username', { _username: data.user_id });
        
        if (lookupError) throw lookupError;
        if (!userId) {
          throw new Error(`User "${data.user_id}" not found. Please check the username.`);
        }
        resolvedUserId = userId;
      }
      
      const { data: member, error } = await supabase
        .from('project_members')
        .insert({
          project_id: data.project_id,
          user_id: resolvedUserId,
          role: data.role,
        })
        .select()
        .single();
      if (error) throw error;
      return member as ProjectMember;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-members', data.project_id] });
    },
  });
}

export function useUpdateProjectMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      role,
    }: {
      id: string;
      role: ProjectRole;
    }) => {
      const { data, error } = await supabase
        .from('project_members')
        .update({ role })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as ProjectMember;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-members', data.project_id] });
    },
  });
}

export function useRemoveProjectMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('project_members').delete().eq('id', id);
      if (error) throw error;
      return projectId;
    },
    onSuccess: (projectId) => {
      queryClient.invalidateQueries({ queryKey: ['project-members', projectId] });
    },
  });
}

// Search Users by partial name match
export function useSearchUsers(searchTerm: string) {
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  return useQuery({
    queryKey: ['search-users', debouncedTerm],
    queryFn: async () => {
      if (!debouncedTerm || debouncedTerm.length < 2) return [];
      const { data, error } = await supabase
        .rpc('search_users_by_name', { _search_term: debouncedTerm });
      if (error) throw error;
      return data as { user_id: string; username: string; display_name: string | null }[];
    },
    enabled: debouncedTerm.length >= 2,
  });
}
