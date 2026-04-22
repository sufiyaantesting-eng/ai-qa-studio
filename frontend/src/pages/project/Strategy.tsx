import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStrategy, useUpsertStrategy, useRequirements, useOutOfScope } from '@/hooks/useProjectData';
import { useProjectRole } from '@/hooks/useProjects';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Sparkles, Loader2, Save, CheckCircle, Edit2, AlertCircle, ArrowRight, Ban } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const defaultStrategyTemplate = `# Test Strategy Document

## 1. Scope
### In Scope
- Feature 1: User authentication and authorization
- Feature 2: Dashboard and reporting
- Feature 3: Data management CRUD operations

### Out of Scope
- Third-party integrations (Phase 2)
- Performance optimization (separate initiative)

## 2. Test Types & Levels

### Unit Testing
- Coverage target: 80%
- Framework: Jest/Vitest
- Responsibility: Development team

### Integration Testing
- API contract testing
- Database integration
- External service mocks

### End-to-End Testing
- Critical user journeys
- Framework: Playwright/Cypress
- Environments: Staging, Pre-prod

### Performance Testing
- Load testing for concurrent users
- Stress testing for peak loads
- Response time benchmarks

## 3. Test Environments

| Environment | Purpose | Data |
|-------------|---------|------|
| Dev | Developer testing | Mock data |
| QA | Formal QA cycles | Sanitized production data |
| Staging | Pre-release validation | Production-like |
| Production | Smoke tests only | Live data |

## 4. Test Data Strategy
- Use factory patterns for test data generation
- Maintain separate data sets per environment
- Implement data cleanup after test runs
- PII data masking for non-production environments

## 5. Entry & Exit Criteria

### Entry Criteria
- Code complete and merged to feature branch
- Unit tests passing (>80% coverage)
- Build successful
- Test environment available

### Exit Criteria
- All P0/P1 test cases executed
- No open P0/P1 defects
- Test coverage metrics met
- Sign-off from QA Lead

## 6. Automation Approach
- Prioritize automation for regression suites
- Manual testing for exploratory and UX validation
- CI/CD integration for automated test execution
- Parallel execution for faster feedback

## 7. Defect Management
- Defect tracking in project management tool
- Severity classification: P0 (Critical), P1 (High), P2 (Medium), P3 (Low)
- SLA for defect resolution based on severity
- Daily defect triage meetings during test cycles

## 8. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Environment instability | Dedicated test environment with SLA |
| Test data availability | Automated data generation scripts |
| Resource constraints | Cross-training team members |
| Scope creep | Strict change control process |
`;

export default function Strategy() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { data: strategy, isLoading } = useStrategy(projectId);
  const { data: requirements } = useRequirements(projectId);
  const { data: outOfScope } = useOutOfScope(projectId);
  const { data: userRole } = useProjectRole(projectId);
  const upsertStrategy = useUpsertStrategy();
  const { toast } = useToast();

  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const canApprove = ['org_owner', 'project_admin', 'qa_lead'].includes(userRole || '');
  const hasApprovedRequirements = requirements?.some(r => r.req_type === 'functional' && r.status === 'approved');

  const generateStrategy = async () => {
    if (!projectId) return;

    // Build out-of-scope section from database
    let template = defaultStrategyTemplate;
    if (outOfScope && outOfScope.length > 0) {
      const oosItems = outOfScope.map(oos => `- ${oos.item}${oos.reason ? ` (${oos.reason})` : ''}`).join('\n');
      template = template.replace(
        '### Out of Scope\n- Third-party integrations (Phase 2)\n- Performance optimization (separate initiative)',
        `### Out of Scope\n${oosItems}`
      );
    }

    try {
      await upsertStrategy.mutateAsync({
        projectId,
        content_md: template,
      });
      setContent(template);
      setIsEditing(true);
      toast({ title: 'Strategy generated', description: 'Template has been created. Customize it for your project.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleSave = async () => {
    if (!projectId) return;

    try {
      await upsertStrategy.mutateAsync({
        projectId,
        content_md: content,
      });
      setIsEditing(false);
      toast({ title: 'Strategy saved' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleApprove = async () => {
    if (!projectId || !strategy) return;

    try {
      await upsertStrategy.mutateAsync({
        projectId,
        content_md: strategy.content_md || content,
        status: 'approved',
      });
      toast({ title: 'Strategy approved' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const startEditing = () => {
    setContent(strategy?.content_md || '');
    setIsEditing(true);
  };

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
          <h1 className="text-2xl font-bold">Test Strategy</h1>
          <p className="text-muted-foreground">
            Define your testing approach, scope, and methodology
          </p>
        </div>
        <div className="flex items-center gap-2">
          {strategy && <StatusBadge status={strategy.status} />}
          {!strategy && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button 
                      onClick={generateStrategy} 
                      disabled={upsertStrategy.isPending || !hasApprovedRequirements}
                    >
                      {upsertStrategy.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4 mr-2" />
                      )}
                      Generate Strategy
                    </Button>
                  </span>
                </TooltipTrigger>
                {!hasApprovedRequirements && (
                  <TooltipContent>
                    <p>Please approve requirements before generating test strategy.</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          )}
          {strategy && !isEditing && (
            <Button variant="outline" onClick={startEditing}>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          {strategy && canApprove && strategy.status === 'draft' && !isEditing && (
            <Button onClick={handleApprove} className="bg-emerald-600 hover:bg-emerald-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve
            </Button>
          )}
        </div>
      </div>

      {/* Gating Message */}
      {!hasApprovedRequirements && (
        <Card className="bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">Requirements approval required</p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Please approve at least one functional requirement before generating the test strategy.
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-auto"
              onClick={() => navigate(`/project/${projectId}/requirements`)}
            >
              Go to Requirements
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Next Step CTA */}
      {strategy?.status === 'approved' && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="font-medium">Strategy approved!</p>
              <p className="text-sm text-muted-foreground">You can now generate test cases.</p>
            </div>
            <Button onClick={() => navigate(`/project/${projectId}/test-cases`)}>
              Generate Test Cases
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Out of Scope Reference */}
      {outOfScope && outOfScope.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Ban className="w-4 h-4" />
              Out of Scope Items
            </CardTitle>
            <CardDescription>These items are excluded from the project scope</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm space-y-1">
              {outOfScope.slice(0, 5).map((oos) => (
                <li key={oos.id} className="flex items-start gap-2">
                  <span className="text-muted-foreground">•</span>
                  <span>{oos.item}</span>
                  {oos.reason && <span className="text-muted-foreground">— {oos.reason}</span>}
                </li>
              ))}
              {outOfScope.length > 5 && (
                <li className="text-muted-foreground">
                  +{outOfScope.length - 5} more items
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      )}

      {!strategy ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No test strategy yet</h3>
            <p className="text-muted-foreground text-sm mb-4 max-w-sm">
              Generate a test strategy template based on your project requirements, then customize it.
            </p>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button 
                      onClick={generateStrategy} 
                      disabled={upsertStrategy.isPending || !hasApprovedRequirements}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Strategy Template
                    </Button>
                  </span>
                </TooltipTrigger>
                {!hasApprovedRequirements && (
                  <TooltipContent>
                    <p>Please approve requirements first</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </CardContent>
        </Card>
      ) : isEditing ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Edit Strategy</CardTitle>
            <CardDescription>Use Markdown formatting for rich content</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[500px] font-mono text-sm"
              placeholder="Enter your test strategy in Markdown..."
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={upsertStrategy.isPending}>
                {upsertStrategy.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap bg-muted p-4 rounded-lg text-sm">
                {strategy.content_md}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
