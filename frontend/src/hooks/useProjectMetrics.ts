import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ProjectMetric } from '@/types/database';
import type { Json } from '@/integrations/supabase/types';

export function useProjectMetrics(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-metrics', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('project_metrics')
        .select('*')
        .eq('project_id', projectId)
        .order('recorded_at', { ascending: false });
      if (error) throw error;
      return data as ProjectMetric[];
    },
    enabled: !!projectId,
  });
}

export function useLatestMetrics(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-metrics', 'latest', projectId],
    queryFn: async () => {
      if (!projectId) return {};
      const { data, error } = await supabase
        .from('project_metrics')
        .select('*')
        .eq('project_id', projectId)
        .order('recorded_at', { ascending: false });
      if (error) throw error;

      // Group by metric_type and get the latest for each
      const latestByType: Record<string, ProjectMetric> = {};
      for (const metric of data || []) {
        if (!latestByType[metric.metric_type]) {
          latestByType[metric.metric_type] = metric as ProjectMetric;
        }
      }
      return latestByType;
    },
    enabled: !!projectId,
  });
}

export function useRecordMetric() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      project_id: string;
      metric_type: string;
      metric_value: number;
      metadata?: Record<string, unknown>;
    }) => {
      const { data: metric, error } = await supabase
        .from('project_metrics')
        .insert([{
          project_id: data.project_id,
          metric_type: data.metric_type,
          metric_value: data.metric_value,
          metadata: (data.metadata || null) as Json,
        }])
        .select()
        .single();
      if (error) throw error;
      return metric as ProjectMetric;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-metrics', data.project_id] });
    },
  });
}
