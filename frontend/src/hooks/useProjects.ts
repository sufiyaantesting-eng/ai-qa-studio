import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Project, Org, ProjectRole, DomainTemplate, ModuleId } from '@/types/database';

export function useOrgs() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['orgs', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orgs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Org[];
    },
    enabled: !!user,
  });
}

export function useProjects() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['projects', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          orgs (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as (Project & { orgs: Org })[];
    },
    enabled: !!user,
  });
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          orgs (*)
        `)
        .eq('id', projectId)
        .single();

      if (error) throw error;
      return data as Project & { orgs: Org };
    },
    enabled: !!projectId,
  });
}

export function useProjectRole(projectId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['project-role', projectId, user?.id],
    queryFn: async () => {
      if (!projectId || !user) return null;
      const { data, error } = await supabase
        .from('project_members')
        .select('role')
        .eq('project_id', projectId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        // User might not be a member yet
        return null;
      }
      return data.role as ProjectRole;
    },
    enabled: !!projectId && !!user,
  });
}

export function useCreateOrg() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!user) throw new Error('Not authenticated');

      // Generate ID client-side to avoid needing SELECT after INSERT
      const orgId = crypto.randomUUID();

      const { error: orgError } = await supabase
        .from('orgs')
        .insert({ id: orgId, name });

      if (orgError) throw orgError;

      // Add creator as org_owner
      const { error: memberError } = await supabase
        .from('org_members')
        .insert({
          org_id: orgId,
          user_id: user.id,
          role: 'org_owner' as ProjectRole,
        });

      if (memberError) throw memberError;

      return { id: orgId, name, created_at: new Date().toISOString() } as Org;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orgs'] });
    },
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      org_id: string;
      name: string;
      description?: string;
      domain_template: DomainTemplate;
      test_stack?: string;
      enabled_modules?: ModuleId[];
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          ...data,
          created_by: user.id,
          enabled_modules: data.enabled_modules || [
            'requirements_intake',
            'clarifications',
            'requirements_functional',
            'requirements_nonfunctional',
            'test_strategy',
            'test_scenarios',
            'traceability',
            'exports',
          ],
        })
        .select()
        .single();

      if (projectError) throw projectError;

      const { error: memberError } = await supabase
        .from('project_members')
        .insert({
          project_id: project.id,
          user_id: user.id,
          role: 'project_admin' as ProjectRole,
        });

      if (memberError) throw memberError;

      return project as Project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Pick<Project, 'name' | 'description' | 'domain_template' | 'test_stack' | 'enabled_modules' | 'needs_reapproval'>>;
    }) => {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Project;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', data.id] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
