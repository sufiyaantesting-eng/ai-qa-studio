import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useClarifications, useCreateClarification, useUpdateClarification, useRequirements, useProjectMembers } from '@/hooks/useProjectData';
import { useProjectRole } from '@/hooks/useProjects';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge, OptionalBadge } from '@/components/ui/StatusBadge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Sparkles, Loader2, MessageSquare, Edit, ArrowRight, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { Clarification, ClarificationStatus, ProjectRole } from '@/types/database';

const roleLabels: Record<ProjectRole, string> = {
  org_owner: 'Org Owner',
  project_admin: 'Project Admin',
  qa_lead: 'QA Lead',
  qa_engineer: 'QA Engineer',
  product_ba: 'Product/BA',
  viewer: 'Viewer',
};

export default function Clarifications() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: clarifications, isLoading } = useClarifications(projectId);
  const { data: requirements } = useRequirements(projectId);
  const { data: members } = useProjectMembers(projectId);
  const { data: userRole } = useProjectRole(projectId);
  const createClarification = useCreateClarification();
  const updateClarification = useUpdateClarification();
  const { toast } = useToast();

  const [editingClarification, setEditingClarification] = useState<Clarification | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ClarificationStatus>('open');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('');
  const [isOptional, setIsOptional] = useState(false);

  // Check if requirements are approved (governance lock)
  const requirementsApproved = requirements?.some(r => r.status === 'approved') || false;
  const isAdmin = ['org_owner', 'project_admin'].includes(userRole || '');
  const isLocked = requirementsApproved && !isAdmin;

  const generateClarifications = async () => {
    if (!projectId) return;

    const stubQuestions = [
      { question: 'What are the primary user roles and their expected permissions?', optional: false },
      { question: 'What is the expected concurrent user load for the system?', optional: false },
      { question: 'Are there any specific compliance requirements (GDPR, HIPAA, etc.)?', optional: false },
      { question: 'What browsers and devices should be supported?', optional: true },
      { question: 'What are the acceptable response times for critical operations?', optional: false },
    ];

    for (const q of stubQuestions) {
      try {
        await createClarification.mutateAsync({
          project_id: projectId,
          question: q.question,
          module_tag: 'General',
          is_optional: q.optional,
        });
      } catch (error) {
        console.error('Failed to create clarification:', error);
      }
    }

    toast({
      title: 'Clarifications generated',
      description: `${stubQuestions.length} clarification questions have been added.`,
    });
  };

  const handleSaveAnswer = async () => {
    if (!editingClarification) return;

    const updates: any = {
      answer: answerText,
      status: selectedStatus,
      is_optional: isOptional,
    };

    if (selectedAssignee) {
      updates.assignee_user_id = selectedAssignee === 'none' ? null : selectedAssignee;
    }

    if (selectedStatus === 'closed') {
      updates.closed_at = new Date().toISOString();
    }

    try {
      await updateClarification.mutateAsync({
        id: editingClarification.id,
        projectId,
        updates,
      });
      toast({ title: 'Clarification updated' });
      setEditingClarification(null);
      setAnswerText('');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const openStats = clarifications?.filter((c) => c.status === 'open').length || 0;
  const answeredStats = clarifications?.filter((c) => c.status === 'answered').length || 0;
  const allAnswered = clarifications?.length ? clarifications.every(c => c.status === 'answered' || c.status === 'closed' || c.is_optional) : false;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clarifications</h1>
          <p className="text-muted-foreground">
            Generate and track clarification questions from your requirements
          </p>
        </div>
        <div className="flex gap-2">
          {isLocked && (
            <div className="flex items-center gap-2 text-amber-600 text-sm">
              <Lock className="w-4 h-4" />
              Locked (Requirements approved)
            </div>
          )}
          <Button variant="outline" onClick={generateClarifications} disabled={createClarification.isPending || isLocked}>
            {createClarification.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            Generate Questions
          </Button>
        </div>
      </div>

      {/* Next Step CTA */}
      {allAnswered && clarifications && clarifications.length > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">All clarifications addressed!</p>
                <p className="text-sm text-muted-foreground">Generate requirements from your clarifications</p>
              </div>
            </div>
            <Button asChild>
              <Link to={`/project/${projectId}/requirements`}>
                Generate Requirements
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{openStats}</div>
                <p className="text-sm text-muted-foreground">Open</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{answeredStats}</div>
                <p className="text-sm text-muted-foreground">Answered</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clarifications Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Clarification Log</CardTitle>
          <CardDescription>All clarification questions and their answers</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : clarifications?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No clarifications yet</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                Generate clarification questions from your requirements to identify ambiguities.
              </p>
              <Button variant="outline" onClick={generateClarifications}>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Questions
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[35%]">Question</TableHead>
                  <TableHead className="w-[25%]">Answer</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clarifications?.map((clarification) => (
                  <TableRow key={clarification.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{clarification.question}</span>
                        {clarification.is_optional && <OptionalBadge />}
                      </div>
                    </TableCell>
                    <TableCell>
                      {clarification.answer ? (
                        <Popover>
                          <PopoverTrigger className="text-left text-muted-foreground truncate max-w-[200px] block hover:text-foreground cursor-pointer">
                            {clarification.answer.length > 50 ? `${clarification.answer.slice(0, 50)}...` : clarification.answer}
                          </PopoverTrigger>
                          <PopoverContent className="w-80 max-h-60 overflow-y-auto">
                            <p className="text-sm whitespace-pre-wrap">{clarification.answer}</p>
                          </PopoverContent>
                        </Popover>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 bg-muted rounded text-xs">
                        {clarification.module_tag || 'General'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={clarification.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(clarification.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isLocked}
                        onClick={() => {
                          setEditingClarification(clarification);
                          setAnswerText(clarification.answer || '');
                          setSelectedStatus(clarification.status);
                          setSelectedAssignee(clarification.assignee_user_id || '');
                          setIsOptional(clarification.is_optional);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Answer Dialog */}
      <Dialog open={!!editingClarification} onOpenChange={() => setEditingClarification(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Clarification</DialogTitle>
            <DialogDescription>{editingClarification?.question}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Answer</Label>
              <Textarea
                placeholder="Enter your answer..."
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={selectedStatus} onValueChange={(v) => setSelectedStatus(v as ClarificationStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="pending_input">Pending Input</SelectItem>
                    <SelectItem value="answered">Answered</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Select value={selectedAssignee} onValueChange={setSelectedAssignee}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {members?.map((m) => (
                      <SelectItem key={m.id} value={m.user_id}>
                        {m.member_id || 'MBR-0001'} ({roleLabels[m.role] || m.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="optional" checked={isOptional} onCheckedChange={setIsOptional} />
              <Label htmlFor="optional">Mark as optional (low priority)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingClarification(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAnswer} disabled={updateClarification.isPending}>
              {updateClarification.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
