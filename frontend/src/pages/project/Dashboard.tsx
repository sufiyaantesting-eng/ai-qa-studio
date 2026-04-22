import { useParams, Link } from 'react-router-dom';
import { useProject } from '@/hooks/useProjects';
import {
  useSourceFiles,
  useClarifications,
  useRequirements,
  useStrategy,
  useTestCases,
  useAuditEvents,
} from '@/hooks/useProjectData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  FileText,
  MessageSquareMore,
  ListChecks,
  ClipboardList,
  TestTube2,
  CheckCircle2,
  Circle,
  ArrowRight,
  Clock,
  User,
} from 'lucide-react';
import { format } from 'date-fns';

export default function ProjectDashboard() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: project } = useProject(projectId);
  const { data: sourceFiles } = useSourceFiles(projectId);
  const { data: clarifications } = useClarifications(projectId);
  const { data: requirements } = useRequirements(projectId);
  const { data: strategy } = useStrategy(projectId);
  const { data: testCases } = useTestCases(projectId);
  const { data: auditEvents } = useAuditEvents(projectId);

  const hasPRD = (sourceFiles?.length || 0) > 0;
  const allClarificationsAnswered =
    clarifications?.length ? clarifications.every((c) => c.status === 'answered' || c.status === 'closed' || c.is_optional) : false;
  const allRequirementsApproved =
    requirements?.length ? requirements.every((r) => r.status === 'approved') : false;
  const strategyApproved = strategy?.status === 'approved';
  // Exclude archived test cases from count
  const activeTestCases = testCases?.filter(tc => !tc.archived);
  const hasTestCases = (activeTestCases?.length || 0) > 0;

  const checklist = [
    {
      label: 'PRD Uploaded',
      done: hasPRD,
      link: `/project/${projectId}/sources`,
      icon: FileText,
    },
    {
      label: 'Clarifications Answered',
      done: allClarificationsAnswered && (clarifications?.length || 0) > 0,
      link: `/project/${projectId}/clarifications`,
      icon: MessageSquareMore,
    },
    {
      label: 'Requirements Approved',
      done: allRequirementsApproved && (requirements?.length || 0) > 0,
      link: `/project/${projectId}/requirements`,
      icon: ListChecks,
    },
    {
      label: 'Strategy Approved',
      done: strategyApproved,
      link: `/project/${projectId}/strategy`,
      icon: ClipboardList,
    },
    {
      label: 'Test Cases Generated',
      done: hasTestCases,
      link: `/project/${projectId}/test-cases`,
      icon: TestTube2,
    },
  ];

  const completedSteps = checklist.filter((item) => item.done).length;
  const progressPercent = (completedSteps / checklist.length) * 100;

  const getActionLabel = (action: string, entityType: string): string => {
    return `${action.charAt(0).toUpperCase() + action.slice(1)} ${entityType.replace('_', ' ')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">{project?.name || 'Project Dashboard'}</h1>
        <p className="text-muted-foreground">{project?.description || 'Track your QA progress'}</p>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Project Progress</CardTitle>
          <CardDescription>
            {completedSteps} of {checklist.length} steps completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-6">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="space-y-3">
            {checklist.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors group"
              >
                <div className="flex items-center gap-3">
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-status-approved" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground" />
                  )}
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                  <span className={item.done ? 'text-muted-foreground' : 'font-medium'}>
                    {item.label}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{sourceFiles?.length || 0}</div>
            <p className="text-sm text-muted-foreground">Source Files</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{requirements?.length || 0}</div>
            <p className="text-sm text-muted-foreground">Requirements</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{activeTestCases?.length || 0}</div>
            <p className="text-sm text-muted-foreground">Active Test Cases</p>
            <p className="text-xs text-muted-foreground mt-1">(excludes archived)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {clarifications?.filter((c) => c.status === 'open').length || 0}
            </div>
            <p className="text-sm text-muted-foreground">Open Clarifications</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {auditEvents?.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No activity yet</p>
          ) : (
            <div className="space-y-4">
              {auditEvents?.slice(0, 10).map((event) => (
                <div key={event.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {getActionLabel(event.action, event.entity_type)}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>{format(new Date(event.created_at), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
