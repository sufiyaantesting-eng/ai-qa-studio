import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { TestScenario, PriorityLevel } from '@/types/database';

export function useTestScenarios(projectId: string | undefined) {
  return useQuery({
    queryKey: ['test-scenarios', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('test_scenarios')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map(s => ({ ...s, priority: s.priority as PriorityLevel })) as TestScenario[];
    },
    enabled: !!projectId,
  });
}

export function useCreateTestScenario() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      title: string;
      description?: string;
      capability?: string;
      bdd_gherkin?: string;
      priority?: PriorityLevel;
    }) => {
      const { data: scenario, error } = await supabase
        .from('test_scenarios')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'test_scenario',
          entity_id: scenario.id,
        });
      }

      return { ...scenario, priority: scenario.priority as PriorityLevel } as TestScenario;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['test-scenarios', data.project_id] });
    },
  });
}

export function useUpdateTestScenario() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      updates,
    }: {
      id: string;
      projectId: string;
      updates: Partial<TestScenario>;
    }) => {
      const { data, error } = await supabase
        .from('test_scenarios')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return { data: { ...data, priority: data.priority as PriorityLevel } as TestScenario, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['test-scenarios', projectId] });
    },
  });
}

export function useDeleteTestScenario() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('test_scenarios').delete().eq('id', id);
      if (error) throw error;
      return projectId;
    },
    onSuccess: (projectId) => {
      queryClient.invalidateQueries({ queryKey: ['test-scenarios', projectId] });
    },
  });
}
