import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { AcceptanceCriterion } from '@/types/database';

export function useAcceptanceCriteria(projectId: string | undefined) {
  return useQuery({
    queryKey: ['acceptance-criteria', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('acceptance_criteria')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as AcceptanceCriterion[];
    },
    enabled: !!projectId,
  });
}

export function useAcceptanceCriteriaByRequirement(requirementId: string | undefined) {
  return useQuery({
    queryKey: ['acceptance-criteria', 'requirement', requirementId],
    queryFn: async () => {
      if (!requirementId) return [];
      const { data, error } = await supabase
        .from('acceptance_criteria')
        .select('*')
        .eq('requirement_id', requirementId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as AcceptanceCriterion[];
    },
    enabled: !!requirementId,
  });
}

export function useCreateAcceptanceCriterion() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      requirement_id: string;
      criterion: string;
      source_clarification_id?: string;
    }) => {
      const { data: criterion, error } = await supabase
        .from('acceptance_criteria')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'acceptance_criterion',
          entity_id: criterion.id,
        });
      }

      return criterion as AcceptanceCriterion;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['acceptance-criteria', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['acceptance-criteria', 'requirement', data.requirement_id] });
    },
  });
}

export function useDeleteAcceptanceCriterion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId, requirementId }: { id: string; projectId: string; requirementId: string }) => {
      const { error } = await supabase.from('acceptance_criteria').delete().eq('id', id);
      if (error) throw error;
      return { projectId, requirementId };
    },
    onSuccess: ({ projectId, requirementId }) => {
      queryClient.invalidateQueries({ queryKey: ['acceptance-criteria', projectId] });
      queryClient.invalidateQueries({ queryKey: ['acceptance-criteria', 'requirement', requirementId] });
    },
  });
}
