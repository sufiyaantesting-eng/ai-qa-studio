import { useParams } from 'react-router-dom';
import { useAuditEvents } from '@/hooks/useProjectData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  FileText,
  MessageSquare,
  ListChecks,
  TestTube2,
  ClipboardList,
  CheckCircle,
  Upload,
  Edit,
  Trash,
  Plus,
  Loader2,
  History,
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const actionIcons: Record<string, typeof FileText> = {
  uploaded: Upload,
  created: Plus,
  updated: Edit,
  approved: CheckCircle,
  deleted: Trash,
};

const entityIcons: Record<string, typeof FileText> = {
  source_file: FileText,
  clarification: MessageSquare,
  requirement: ListChecks,
  strategy: ClipboardList,
  test_case: TestTube2,
};

export default function AuditLog() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: events, isLoading } = useAuditEvents(projectId);

  const getActionIcon = (action: string) => {
    return actionIcons[action] || Edit;
  };

  const getEntityIcon = (entityType: string) => {
    return entityIcons[entityType] || FileText;
  };

  const formatEntityType = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'approved':
        return 'text-emerald-600 bg-emerald-100';
      case 'deleted':
        return 'text-red-600 bg-red-100';
      case 'uploaded':
        return 'text-blue-600 bg-blue-100';
      case 'created':
        return 'text-primary bg-primary/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Audit Log</h1>
        <p className="text-muted-foreground">
          Track all changes and actions in this project
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Activity Timeline</CardTitle>
          <CardDescription>
            Recent actions performed by team members
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : events?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <History className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No activity yet</h3>
              <p className="text-muted-foreground text-sm">
                Actions will be logged here as you work on the project.
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-1">
                {events?.map((event, idx) => {
                  const ActionIcon = getActionIcon(event.action);
                  const EntityIcon = getEntityIcon(event.entity_type);
                  const isFirst = idx === 0;
                  const isLast = idx === events.length - 1;

                  return (
                    <div key={event.id} className="flex gap-4">
                      {/* Timeline */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${getActionColor(
                            event.action
                          )}`}
                        >
                          <ActionIcon className="w-5 h-5" />
                        </div>
                        {!isLast && <div className="w-0.5 flex-1 bg-border my-2" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-6">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium capitalize">{event.action}</span>
                          <EntityIcon className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {formatEntityType(event.entity_type)}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDateTime(event.created_at)}
                        </div>
                        {event.metadata && (
                          <div className="mt-2 text-sm bg-muted p-2 rounded">
                            {JSON.stringify(event.metadata)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
