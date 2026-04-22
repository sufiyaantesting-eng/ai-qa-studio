import { useParams } from 'react-router-dom';
import {
  useRequirements,
  useTestCases,
  useStrategy,
  useReqCaseLinks,
} from '@/hooks/useProjectData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileJson, FileText, Table as TableIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Exports() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: requirements } = useRequirements(projectId);
  const { data: testCases } = useTestCases(projectId);
  const { data: strategy } = useStrategy(projectId);
  const { data: links } = useReqCaseLinks(projectId);
  const { toast } = useToast();

  const exportRequirements = (format: 'json' | 'csv') => {
    if (!requirements?.length) {
      toast({ title: 'No data', description: 'No requirements to export.', variant: 'destructive' });
      return;
    }

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(requirements, null, 2)], { type: 'application/json' });
      downloadBlob(blob, 'requirements.json');
    } else {
      const headers = ['ID', 'Type', 'Title', 'Description', 'Priority', 'Status', 'Source', 'Tags'];
      const rows = requirements.map((r) => [
        r.id,
        r.req_type,
        `"${r.title}"`,
        `"${r.description || ''}"`,
        r.priority,
        r.status,
        r.source_ref || '',
        r.tags?.join(';') || '',
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      downloadBlob(blob, 'requirements.csv');
    }

    toast({ title: 'Export complete', description: `Requirements exported as ${format.toUpperCase()}.` });
  };

  const exportTestCases = (format: 'json' | 'csv') => {
    if (!testCases?.length) {
      toast({ title: 'No data', description: 'No test cases to export.', variant: 'destructive' });
      return;
    }

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(testCases, null, 2)], { type: 'application/json' });
      downloadBlob(blob, 'test-cases.json');
    } else {
      const headers = ['ID', 'Title', 'Preconditions', 'Steps', 'Expected Result', 'Type', 'Priority', 'Suite'];
      const rows = testCases.map((tc) => [
        tc.id,
        `"${tc.title}"`,
        `"${tc.preconditions || ''}"`,
        `"${(tc.steps_md || '').replace(/"/g, '""')}"`,
        `"${tc.expected_result || ''}"`,
        tc.case_type,
        tc.priority,
        tc.suite || '',
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      downloadBlob(blob, 'test-cases.csv');
    }

    toast({ title: 'Export complete', description: `Test cases exported as ${format.toUpperCase()}.` });
  };

  const exportStrategy = () => {
    if (!strategy?.content_md) {
      toast({ title: 'No data', description: 'No strategy to export.', variant: 'destructive' });
      return;
    }

    const blob = new Blob([strategy.content_md], { type: 'text/markdown' });
    downloadBlob(blob, 'test-strategy.md');

    toast({ title: 'Export complete', description: 'Strategy exported as Markdown.' });
  };

  const exportTraceability = () => {
    if (!requirements?.length || !testCases?.length) {
      toast({ title: 'No data', description: 'No traceability data to export.', variant: 'destructive' });
      return;
    }

    const data = requirements.map((req) => {
      const linkedCaseIds = links?.filter((l) => l.requirement_id === req.id).map((l) => l.test_case_id) || [];
      const linkedCases = testCases.filter((tc) => linkedCaseIds.includes(tc.id));

      return {
        requirement_id: req.id,
        requirement_title: req.title,
        requirement_type: req.req_type,
        priority: req.priority,
        linked_test_cases: linkedCases.map((tc) => ({
          id: tc.id,
          title: tc.title,
        })),
        coverage: linkedCases.length > 0 ? 'Covered' : 'Gap',
      };
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'traceability-matrix.json');

    toast({ title: 'Export complete', description: 'Traceability matrix exported.' });
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportOptions = [
    {
      title: 'Requirements',
      description: 'Export all functional and non-functional requirements',
      icon: TableIcon,
      count: requirements?.length || 0,
      actions: [
        { label: 'JSON', format: 'json' as const, onClick: () => exportRequirements('json') },
        { label: 'CSV', format: 'csv' as const, onClick: () => exportRequirements('csv') },
      ],
    },
    {
      title: 'Test Cases',
      description: 'Export all test cases with steps and expected results',
      icon: FileJson,
      count: testCases?.length || 0,
      actions: [
        { label: 'JSON', format: 'json' as const, onClick: () => exportTestCases('json') },
        { label: 'CSV', format: 'csv' as const, onClick: () => exportTestCases('csv') },
      ],
    },
    {
      title: 'Test Strategy',
      description: 'Export the test strategy document',
      icon: FileText,
      count: strategy ? 1 : 0,
      actions: [{ label: 'Markdown', onClick: exportStrategy }],
    },
    {
      title: 'Traceability Matrix',
      description: 'Export requirement-to-test-case mappings',
      icon: Download,
      count: links?.length || 0,
      actions: [{ label: 'JSON', onClick: exportTraceability }],
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Exports</h1>
        <p className="text-muted-foreground">Download project artifacts in various formats</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {exportOptions.map((option) => (
          <Card key={option.title}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <option.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">
                  {option.count} {option.count === 1 ? 'item' : 'items'}
                </span>
              </div>
              <CardTitle className="text-lg">{option.title}</CardTitle>
              <CardDescription>{option.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {option.actions.map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    size="sm"
                    onClick={action.onClick}
                    disabled={option.count === 0}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {action.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Integrations Coming Soon */}
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-lg">Integrations</CardTitle>
          <CardDescription>
            Connect to external tools for seamless artifact management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {['Jira', 'TestRail', 'Azure DevOps'].map((tool) => (
              <div
                key={tool}
                className="p-4 rounded-lg border border-dashed flex flex-col items-center justify-center text-center"
              >
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-3">
                  <Download className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="font-medium">{tool}</div>
                <div className="text-xs text-muted-foreground">Coming soon</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
