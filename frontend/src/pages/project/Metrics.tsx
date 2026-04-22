import { useParams } from 'react-router-dom';
import { useRequirements, useTestCases, useSourceFiles, useStrategy } from '@/hooks/useProjectData';
import { useReqCaseLinks } from '@/hooks/useProjectData';
import { useLatestMetrics } from '@/hooks/useProjectMetrics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  Target, 
  TrendingUp, 
  FileText,
  TestTube2,
  Sparkles,
  Loader2 
} from 'lucide-react';

export default function Metrics() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: requirements, isLoading: reqLoading } = useRequirements(projectId);
  const { data: testCases, isLoading: tcLoading } = useTestCases(projectId);
  const { data: sourceFiles } = useSourceFiles(projectId);
  const { data: strategy } = useStrategy(projectId);
  const { data: links } = useReqCaseLinks(projectId);
  const { data: metrics, isLoading: metricsLoading } = useLatestMetrics(projectId);

  const isLoading = reqLoading || tcLoading || metricsLoading;

  // Calculate metrics
  const totalRequirements = requirements?.length || 0;
  const approvedRequirements = requirements?.filter(r => r.status === 'approved').length || 0;
  const functionalReqs = requirements?.filter(r => r.req_type === 'functional').length || 0;
  
  const totalTestCases = testCases?.filter(tc => !tc.archived).length || 0;
  const approvedTestCases = testCases?.filter(tc => tc.approval_status === 'approved' && !tc.archived).length || 0;
  const automationReadyCases = testCases?.filter(tc => tc.case_type === 'automation_ready' && !tc.archived).length || 0;
  
  // Calculate coverage
  const coveredReqIds = new Set(links?.map(l => l.requirement_id) || []);
  const coverage = totalRequirements > 0 
    ? Math.round((coveredReqIds.size / totalRequirements) * 100) 
    : 0;
  
  // Calculate automation acceptance rate
  const automationRate = totalTestCases > 0 
    ? Math.round((automationReadyCases / totalTestCases) * 100) 
    : 0;

  // Stub metrics for time tracking (would be calculated from audit events in production)
  const prdUploadDate = sourceFiles?.[0]?.uploaded_at;
  const strategyApprovalDate = strategy?.status === 'approved' ? strategy.updated_at : null;
  
  let timeToStrategy = 'N/A';
  if (prdUploadDate && strategyApprovalDate) {
    const diffMs = new Date(strategyApprovalDate).getTime() - new Date(prdUploadDate).getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    timeToStrategy = diffDays > 0 ? `${diffDays}d ${diffHours}h` : `${diffHours}h`;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Metrics & Analytics</h1>
          <p className="text-muted-foreground">
            Track project progress and quality metrics
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{timeToStrategy}</div>
                <p className="text-sm text-muted-foreground">PRD → Strategy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Target className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{coverage}%</div>
                <p className="text-sm text-muted-foreground">Test Coverage</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{automationRate}%</div>
                <p className="text-sm text-muted-foreground">Automation Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {totalTestCases > 0 ? Math.round((approvedTestCases / totalTestCases) * 100) : 0}%
                </div>
                <p className="text-sm text-muted-foreground">Cases Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Requirements Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm">Total Requirements</span>
              <Badge variant="secondary">{totalRequirements}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Functional</span>
              <Badge variant="outline">{functionalReqs}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Non-Functional</span>
              <Badge variant="outline">{totalRequirements - functionalReqs}</Badge>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Approval Progress</span>
                <span>{approvedRequirements}/{totalRequirements}</span>
              </div>
              <Progress 
                value={totalRequirements > 0 ? (approvedRequirements / totalRequirements) * 100 : 0} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TestTube2 className="w-5 h-5" />
              Test Cases Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm">Total Test Cases</span>
              <Badge variant="secondary">{totalTestCases}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Manual</span>
              <Badge variant="outline">{totalTestCases - automationReadyCases}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Automation Ready</span>
              <Badge variant="outline">{automationReadyCases}</Badge>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Approval Progress</span>
                <span>{approvedTestCases}/{totalTestCases}</span>
              </div>
              <Progress 
                value={totalTestCases > 0 ? (approvedTestCases / totalTestCases) * 100 : 0} 
                className="h-2" 
              />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Coverage Analysis
            </CardTitle>
            <CardDescription>
              Requirements with linked test cases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Requirements with Test Coverage</span>
                    <span>{coveredReqIds.size}/{totalRequirements}</span>
                  </div>
                  <Progress value={coverage} className="h-3" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{coverage}%</div>
                  <p className="text-xs text-muted-foreground">Coverage</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-2xl font-semibold text-emerald-600">{coveredReqIds.size}</div>
                  <p className="text-xs text-muted-foreground">Covered</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-amber-600">{totalRequirements - coveredReqIds.size}</div>
                  <p className="text-xs text-muted-foreground">Gaps</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-blue-600">{links?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">Total Links</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
