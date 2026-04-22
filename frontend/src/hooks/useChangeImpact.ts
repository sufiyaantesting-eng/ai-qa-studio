import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { ChangeImpactEvent, ChangeImpactStatus } from '@/types/database';

export function useChangeImpactEvents(projectId: string | undefined) {
  return useQuery({
    queryKey: ['change-impact-events', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('change_impact_events')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ChangeImpactEvent[];
    },
    enabled: !!projectId,
  });
}

export function useCreateChangeImpactEvent() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      source_file_id?: string;
      change_type: string;
      affected_requirements?: string[];
      affected_test_cases?: string[];
    }) => {
      const { data: event, error } = await supabase
        .from('change_impact_events')
        .insert(data)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: data.project_id,
          actor_user_id: user.id,
          action: 'detected',
          entity_type: 'change_impact',
          entity_id: event.id,
        });
      }

      return event as ChangeImpactEvent;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['change-impact-events', data.project_id] });
    },
  });
}

export function useUpdateChangeImpactEvent() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      status,
    }: {
      id: string;
      projectId: string;
      status: ChangeImpactStatus;
    }) => {
      const updates: Partial<ChangeImpactEvent> = {
        status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user?.id,
      };

      const { data, error } = await supabase
        .from('change_impact_events')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      if (user) {
        await supabase.from('audit_events').insert({
          project_id: projectId,
          actor_user_id: user.id,
          action: status === 'reviewed' ? 'reviewed' : 'dismissed',
          entity_type: 'change_impact',
          entity_id: id,
        });
      }

      return { data: data as ChangeImpactEvent, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['change-impact-events', projectId] });
    },
  });
}
