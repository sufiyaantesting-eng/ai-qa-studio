import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'status-badge-draft' },
  approved: { label: 'Approved', className: 'status-badge-approved' },
  open: { label: 'Open', className: 'status-badge-open' },
  pending_input: { label: 'Pending Input', className: 'bg-orange-100 text-orange-800 border-orange-200' },
  answered: { label: 'Answered', className: 'status-badge-answered' },
  closed: { label: 'Closed', className: 'bg-gray-100 text-gray-800 border-gray-200' },
  not_approved: { label: 'Not Approved', className: 'bg-gray-100 text-gray-600 border-gray-200' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800 border-gray-200' };

  return (
    <Badge variant="outline" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}

interface PriorityBadgeProps {
  priority: 'p0' | 'p1' | 'p2';
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const priorityConfig = {
    p0: { label: 'P0 - Critical', className: 'priority-badge-p0' },
    p1: { label: 'P1 - High', className: 'priority-badge-p1' },
    p2: { label: 'P2 - Medium', className: 'priority-badge-p2' },
  };

  const config = priorityConfig[priority];

  return (
    <Badge variant="outline" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}

export function OptionalBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn('bg-purple-100 text-purple-800 border-purple-200', className)}>
      Optional
    </Badge>
  );
}

export function ArchivedBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn('bg-gray-200 text-gray-600 border-gray-300', className)}>
      Archived
    </Badge>
  );
}
