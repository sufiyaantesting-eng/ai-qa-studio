import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Assumption } from '@/types/database';

export function useAssumptions(projectId: string | undefined) {
  return useQuery({
    queryKey: ['assumptions', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('assumptions')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Assumption[];
    },
    enabled: !!projectId,
  });
}

export function useCreateAssumption() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      assumption: string;
      source_clarification_id?: string;
    }) => {
      const { data: assumption, error } = await supabase
        .from('assumptions')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'created',
          entity_type: 'assumption',
          entity_id: assumption.id,
        });
      }

      return assumption as Assumption;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['assumptions', data.project_id] });
    },
  });
}

export function useUpdateAssumption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      updates,
    }: {
      id: string;
      projectId: string;
      updates: Partial<Assumption>;
    }) => {
      const { data, error } = await supabase
        .from('assumptions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return { data: data as Assumption, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['assumptions', projectId] });
    },
  });
}

export function useDeleteAssumption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('assumptions').delete().eq('id', id);
      if (error) throw error;
      return projectId;
    },
    onSuccess: (projectId) => {
      queryClient.invalidateQueries({ queryKey: ['assumptions', projectId] });
    },
  });
}
