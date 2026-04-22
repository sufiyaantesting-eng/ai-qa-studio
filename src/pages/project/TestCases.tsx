import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { useTestCases, useCreateTestCase, useUpdateTestCase, useRequirements, useCreateAuditEvent } from '@/hooks/useProjectData';
import { useProjectRole } from '@/hooks/useProjects';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PriorityBadge, ArchivedBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Sparkles, Plus, Loader2, TestTube2, Edit, Download, MoreVertical, Archive, CheckCircle, XCircle, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { TestCase, CaseType, PriorityLevel, TestCaseApprovalStatus } from '@/types/database';

export default function TestCases() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [showArchived, setShowArchived] = useState(false);
  const { data: testCases, isLoading } = useTestCases(projectId, showArchived);
  const { data: requirements } = useRequirements(projectId);
  const { data: userRole } = useProjectRole(projectId);
  const createTestCase = useCreateTestCase();
  const updateTestCase = useUpdateTestCase();
  const createAuditEvent = useCreateAuditEvent();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<TestCase | null>(null);
  const [editingCase, setEditingCase] = useState<TestCase | null>(null);
  const [filterSuite, setFilterSuite] = useState<string>('all');
  const [formData, setFormData] = useState({
    title: '',
    preconditions: '',
    steps_md: '',
    expected_result: '',
    case_type: 'manual' as CaseType,
    priority: 'p1' as PriorityLevel,
    suite: '',
    labels: '',
  });

  const canApprove = ['org_owner', 'project_admin', 'qa_lead'].includes(userRole || '');
  const hasApprovedRequirements = requirements?.some(r => r.req_type === 'functional' && r.status === 'approved');

  const generateTestCases = async () => {
    if (!projectId) return;

    const stubCases: Array<{
      title: string;
      preconditions: string;
      steps_md: string;
      expected_result: string;
      case_type: CaseType;
      priority: PriorityLevel;
      suite: string;
      labels: string[];
    }> = [
      {
        title: 'Verify successful login with valid credentials',
        preconditions: 'User has a valid account',
        steps_md: '1. Navigate to login page\n2. Enter valid email\n3. Enter valid password\n4. Click Login button',
        expected_result: 'User is logged in and redirected to dashboard',
        case_type: 'automation_ready',
        priority: 'p0',
        suite: 'Smoke',
        labels: ['auth', 'login'],
      },
      {
        title: 'Verify error message for invalid password',
        preconditions: 'User has a valid account',
        steps_md: '1. Navigate to login page\n2. Enter valid email\n3. Enter invalid password\n4. Click Login button',
        expected_result: 'Error message "Invalid credentials" is displayed',
        case_type: 'automation_ready',
        priority: 'p0',
        suite: 'Smoke',
        labels: ['auth', 'validation'],
      },
      {
        title: 'Verify dashboard loads correct data',
        preconditions: 'User is logged in',
        steps_md: '1. Navigate to dashboard\n2. Verify project count\n3. Verify recent activity section',
        expected_result: 'All dashboard widgets display correct data',
        case_type: 'manual',
        priority: 'p1',
        suite: 'Regression',
        labels: ['dashboard'],
      },
      {
        title: 'Verify file upload functionality',
        preconditions: 'User is logged in, project exists',
        steps_md: '1. Navigate to Sources page\n2. Click Upload button\n3. Select a PDF file\n4. Confirm upload',
        expected_result: 'File is uploaded and appears in the file list',
        case_type: 'automation_ready',
        priority: 'p1',
        suite: 'Regression',
        labels: ['upload', 'files'],
      },
      {
        title: 'Verify session timeout',
        preconditions: 'User is logged in',
        steps_md: '1. Login to application\n2. Wait for session timeout period\n3. Attempt to navigate',
        expected_result: 'User is redirected to login page with session expired message',
        case_type: 'manual',
        priority: 'p2',
        suite: 'Regression',
        labels: ['auth', 'session'],
      },
    ];

    for (const tc of stubCases) {
      try {
        await createTestCase.mutateAsync({
          project_id: projectId,
          ...tc,
        });
      } catch (error) {
        console.error('Failed to create test case:', error);
      }
    }

    toast({
      title: 'Test cases generated',
      description: `${stubCases.length} test cases have been added.`,
    });
  };

  const handleSave = async () => {
    if (!projectId || !formData.title.trim()) return;

    const labels = formData.labels.split(',').map(l => l.trim()).filter(Boolean);

    if (editingCase) {
      try {
        await updateTestCase.mutateAsync({
          id: editingCase.id,
          projectId,
          updates: {
            ...formData,
            labels: labels.length > 0 ? labels : undefined,
          },
        });
        toast({ title: 'Test case updated' });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    } else {
      try {
        await createTestCase.mutateAsync({
          project_id: projectId,
          ...formData,
          labels: labels.length > 0 ? labels : undefined,
        });
        toast({ title: 'Test case created' });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    }

    setDialogOpen(false);
    setEditingCase(null);
    setFormData({
      title: '',
      preconditions: '',
      steps_md: '',
      expected_result: '',
      case_type: 'manual',
      priority: 'p1',
      suite: '',
      labels: '',
    });
  };

  const openEditDialog = (tc: TestCase) => {
    setEditingCase(tc);
    setFormData({
      title: tc.title,
      preconditions: tc.preconditions || '',
      steps_md: tc.steps_md || '',
      expected_result: tc.expected_result || '',
      case_type: tc.case_type,
      priority: tc.priority,
      suite: tc.suite || '',
      labels: tc.labels?.join(', ') || '',
    });
    setDialogOpen(true);
  };

  const handleApprove = async (tc: TestCase, approved: boolean) => {
    try {
      await updateTestCase.mutateAsync({
        id: tc.id,
        projectId,
        updates: { approval_status: approved ? 'approved' : 'not_approved' },
      });
      toast({ title: approved ? 'Test case approved' : 'Test case unapproved' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleArchive = async () => {
    if (!selectedCase || !projectId) return;

    try {
      await updateTestCase.mutateAsync({
        id: selectedCase.id,
        projectId,
        updates: { archived: true },
      });
      toast({ title: 'Test case archived' });
      setArchiveDialogOpen(false);
      setSelectedCase(null);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleUnarchive = async (tc: TestCase) => {
    if (!projectId) return;

    try {
      await updateTestCase.mutateAsync({
        id: tc.id,
        projectId,
        updates: { archived: false },
      });
      toast({ title: 'Test case restored' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const exportTestCases = (format: 'json' | 'csv' | 'xlsx') => {
    const data = testCases?.filter(tc => !tc.archived).map((tc) => ({
      id: `TC-${tc.id.slice(0, 6).toUpperCase()}`,
      title: tc.title,
      preconditions: tc.preconditions || '',
      steps: tc.steps_md || '',
      expected_result: tc.expected_result || '',
      type: tc.case_type,
      priority: tc.priority,
      suite: tc.suite || '',
      labels: tc.labels?.join(', ') || '',
      approval_status: tc.approval_status || 'not_approved',
      bdd_gherkin: tc.bdd_gherkin || '',
      provenance: tc.provenance || '',
      created_at: format === 'xlsx' ? new Date(tc.created_at).toLocaleDateString() : tc.created_at,
      modified_at: tc.modified_at ? (format === 'xlsx' ? new Date(tc.modified_at).toLocaleDateString() : tc.modified_at) : '',
    })) || [];

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      downloadFile(blob, 'test-cases.json');
    } else if (format === 'csv') {
      if (data.length === 0) {
        toast({ title: 'No data to export', variant: 'destructive' });
        return;
      }
      const headers = Object.keys(data[0]).join(',');
      const rows = data.map(row => Object.values(row).map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
      const csv = [headers, ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      downloadFile(blob, 'test-cases.csv');
    } else if (format === 'xlsx') {
      // Proper XLSX export using xlsx library
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');
      
      // Generate buffer
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      downloadFile(blob, 'test-cases.xlsx');
      
      if (projectId) {
        createAuditEvent.mutate({
          project_id: projectId,
          action: 'exported_excel',
          entity_type: 'test_cases',
          metadata: { count: data.length },
        });
      }
    }

    toast({ title: 'Export complete', description: `${data.length} test cases exported as ${format.toUpperCase()}.` });
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const suites = [...new Set(testCases?.map((tc) => tc.suite).filter(Boolean) || [])];
  const filteredCases =
    filterSuite === 'all'
      ? testCases
      : testCases?.filter((tc) => tc.suite === filterSuite);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Test Scenarios/Cases</h1>
          <p className="text-muted-foreground">Manage and track test scenarios for your project</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={!testCases?.length}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportTestCases('json')}>
                Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportTestCases('csv')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportTestCases('xlsx')}>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button 
                    variant="outline" 
                    onClick={generateTestCases} 
                    disabled={createTestCase.isPending || !hasApprovedRequirements}
                  >
                    {createTestCase.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    Generate Test Cases
                  </Button>
                </span>
              </TooltipTrigger>
              {!hasApprovedRequirements && (
                <TooltipContent>
                  <p>Please approve requirements before generating test cases.</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>

          <Button
            onClick={() => {
              setEditingCase(null);
              setFormData({
                title: '',
                preconditions: '',
                steps_md: '',
                expected_result: '',
                case_type: 'manual',
                priority: 'p1',
                suite: '',
                labels: '',
              });
              setDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Test Case
          </Button>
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
                Please approve at least one functional requirement before generating test cases.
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

      {/* Integration Buttons */}
      <div className="flex gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" disabled className="opacity-50">
                Push to Jira
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Jira integration coming soon</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" disabled className="opacity-50">
                Push to TestRail
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>TestRail integration coming soon</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {suites.length > 0 && (
            <>
              <Button
                variant={filterSuite === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterSuite('all')}
              >
                All
              </Button>
              {suites.map((suite) => (
                <Button
                  key={suite}
                  variant={filterSuite === suite ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterSuite(suite!)}
                >
                  {suite}
                </Button>
              ))}
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="show-archived"
            checked={showArchived}
            onCheckedChange={setShowArchived}
          />
          <Label htmlFor="show-archived" className="text-sm">Show archived</Label>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredCases?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <TestTube2 className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No test cases yet</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                Generate test cases from your requirements or add them manually.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead className="w-[25%]">Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Suite</TableHead>
                  <TableHead>Labels</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Approval</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCases?.map((tc) => (
                  <TableRow key={tc.id} className={tc.archived ? 'opacity-50' : ''}>
                    <TableCell className="font-mono text-xs">
                      {tc.scenario_group_id 
                        ? `US_SC${String((testCases?.filter(t => t.scenario_group_id === tc.scenario_group_id).indexOf(tc) ?? 0) + 1).padStart(2, '0')}_TC${String((testCases?.filter(t => !t.archived).indexOf(tc) ?? 0) + 1).padStart(2, '0')}`
                        : `TC-${tc.id.slice(0, 6).toUpperCase()}`}
                    </TableCell>
                    <TableCell className="font-medium">
                      <HoverCard>
                        <HoverCardTrigger asChild>
                          <span className="cursor-pointer hover:text-primary flex items-center gap-2">
                            {tc.title}
                            {tc.archived && <ArchivedBadge />}
                          </span>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-96">
                          <div className="space-y-3">
                            <h4 className="font-semibold">{tc.title}</h4>
                            {tc.preconditions && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground">Preconditions</p>
                                <p className="text-sm">{tc.preconditions}</p>
                              </div>
                            )}
                            {tc.steps_md && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground">Steps</p>
                                <pre className="text-sm whitespace-pre-wrap">{tc.steps_md}</pre>
                              </div>
                            )}
                            {tc.expected_result && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground">Expected Result</p>
                                <p className="text-sm">{tc.expected_result}</p>
                              </div>
                            )}
                            <div className="text-xs text-muted-foreground pt-2 border-t">
                              <p>Created: {format(new Date(tc.created_at), 'MMM d, yyyy HH:mm')}</p>
                              {tc.modified_at && (
                                <p>Modified: {format(new Date(tc.modified_at), 'MMM d, yyyy HH:mm')}</p>
                              )}
                              {tc.regenerated_at && (
                                <p>Regenerated: {format(new Date(tc.regenerated_at), 'MMM d, yyyy HH:mm')}</p>
                              )}
                            </div>
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tc.case_type === 'automation_ready' ? 'default' : 'secondary'}>
                        {tc.case_type === 'automation_ready' ? 'Automation' : 'Manual'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {tc.suite ? (
                        <span className="px-2 py-1 bg-muted rounded text-xs">{tc.suite}</span>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      {tc.labels && tc.labels.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {tc.labels.slice(0, 2).map((label) => (
                            <span key={label} className="text-xs bg-muted px-2 py-0.5 rounded">
                              {label}
                            </span>
                          ))}
                          {tc.labels.length > 2 && (
                            <span className="text-xs text-muted-foreground">+{tc.labels.length - 2}</span>
                          )}
                        </div>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={tc.priority} />
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={tc.approval_status === 'approved' ? 'default' : 'secondary'}
                        className={tc.approval_status === 'approved' ? 'bg-emerald-100 text-emerald-800' : ''}
                      >
                        {tc.approval_status === 'approved' ? 'Approved' : 'Not Approved'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEditDialog(tc)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          {canApprove && !tc.archived && (
                            <>
                              {tc.approval_status !== 'approved' ? (
                                <DropdownMenuItem onClick={() => handleApprove(tc, true)}>
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Approve
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleApprove(tc, false)}>
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Unapprove
                                </DropdownMenuItem>
                              )}
                            </>
                          )}
                          <DropdownMenuSeparator />
                          {!tc.archived ? (
                            <DropdownMenuItem 
                              onClick={() => {
                                setSelectedCase(tc);
                                setArchiveDialogOpen(true);
                              }}
                              className="text-destructive"
                            >
                              <Archive className="w-4 h-4 mr-2" />
                              Archive
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleUnarchive(tc)}>
                              <Archive className="w-4 h-4 mr-2" />
                              Restore
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingCase ? 'Edit Test Case' : 'Add Test Case'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Test case title"
              />
            </div>
            <div className="space-y-2">
              <Label>Preconditions</Label>
              <Textarea
                value={formData.preconditions}
                onChange={(e) => setFormData({ ...formData, preconditions: e.target.value })}
                placeholder="Required setup before test execution"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Test Steps</Label>
              <Textarea
                value={formData.steps_md}
                onChange={(e) => setFormData({ ...formData, steps_md: e.target.value })}
                placeholder="1. Step one&#10;2. Step two&#10;3. Step three"
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Expected Result</Label>
              <Textarea
                value={formData.expected_result}
                onChange={(e) => setFormData({ ...formData, expected_result: e.target.value })}
                placeholder="What should happen after test execution"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={formData.case_type}
                  onValueChange={(v) => setFormData({ ...formData, case_type: v as CaseType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="automation_ready">Automation Ready</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(v) => setFormData({ ...formData, priority: v as PriorityLevel })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="p0">P0 - Critical</SelectItem>
                    <SelectItem value="p1">P1 - High</SelectItem>
                    <SelectItem value="p2">P2 - Medium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Suite</Label>
                <Input
                  value={formData.suite}
                  onChange={(e) => setFormData({ ...formData, suite: e.target.value })}
                  placeholder="Smoke, Regression"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Labels (comma-separated)</Label>
              <Input
                value={formData.labels}
                onChange={(e) => setFormData({ ...formData, labels: e.target.value })}
                placeholder="auth, login, critical"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={createTestCase.isPending || updateTestCase.isPending}>
              {(createTestCase.isPending || updateTestCase.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Archive Confirmation */}
      <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive Test Case</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>Are you sure you want to archive this test case?</p>
              <ul className="list-disc list-inside text-sm space-y-1 mt-2">
                <li>It will be hidden from the main list and excluded from dashboard counts</li>
                <li>You can view archived cases by enabling "Show archived" toggle</li>
                <li>You can restore archived test cases anytime from the actions menu</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchive}>
              Archive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
