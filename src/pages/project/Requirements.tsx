import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  useRequirements,
  useCreateRequirement,
  useUpdateRequirement,
  useOutOfScope,
  useCreateOutOfScope,
  useDeleteOutOfScope,
} from '@/hooks/useProjectData';
import { useProjectRole } from '@/hooks/useProjects';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Badge } from '@/components/ui/badge';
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
import { Sparkles, Plus, Loader2, ListChecks, Edit, CheckCircle, Trash2, Ban, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import type { Requirement, RequirementType, PriorityLevel, OutOfScope } from '@/types/database';

type TabType = 'functional' | 'non_functional' | 'out_of_scope';

export default function Requirements() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { data: requirements, isLoading } = useRequirements(projectId);
  const { data: outOfScope, isLoading: outOfScopeLoading } = useOutOfScope(projectId);
  const { data: userRole } = useProjectRole(projectId);
  const createRequirement = useCreateRequirement();
  const updateRequirement = useUpdateRequirement();
  const createOutOfScope = useCreateOutOfScope();
  const deleteOutOfScope = useDeleteOutOfScope();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>('functional');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [oosDialogOpen, setOosDialogOpen] = useState(false);
  const [deleteOosDialogOpen, setDeleteOosDialogOpen] = useState(false);
  const [selectedOos, setSelectedOos] = useState<OutOfScope | null>(null);
  const [editingReq, setEditingReq] = useState<Requirement | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    source_ref: '',
    priority: 'p1' as PriorityLevel,
    tags: '',
  });
  const [oosFormData, setOosFormData] = useState({ item: '', reason: '' });

  const canApprove = ['org_owner', 'project_admin', 'qa_lead'].includes(userRole || '');
  const isAdmin = ['org_owner', 'project_admin'].includes(userRole || '');

  const filteredRequirements = requirements?.filter((r) => r.req_type === activeTab) || [];
  const hasApprovedFunctional = requirements?.some(r => r.req_type === 'functional' && r.status === 'approved');

  const generateRequirements = async () => {
    if (!projectId) return;

    const stubReqs: { title: string; description: string; type: RequirementType; priority: PriorityLevel }[] = [
      {
        title: 'User Authentication',
        description: 'The system shall allow users to authenticate using email and password.',
        type: 'functional',
        priority: 'p0',
      },
      {
        title: 'Dashboard Display',
        description: 'The system shall display a dashboard with project overview after login.',
        type: 'functional',
        priority: 'p1',
      },
      {
        title: 'File Upload',
        description: 'The system shall support file uploads up to 10MB in PDF, DOCX, and TXT formats.',
        type: 'functional',
        priority: 'p1',
      },
      {
        title: 'Response Time',
        description: 'The system shall respond to user actions within 2 seconds under normal load.',
        type: 'non_functional',
        priority: 'p0',
      },
      {
        title: 'Browser Compatibility',
        description: 'The system shall support the latest versions of Chrome, Firefox, Safari, and Edge.',
        type: 'non_functional',
        priority: 'p1',
      },
    ];

    let functionalCount = 0;
    let nonFunctionalCount = 0;

    for (const req of stubReqs) {
      try {
        await createRequirement.mutateAsync({
          project_id: projectId,
          req_type: req.type,
          title: req.title,
          description: req.description,
          priority: req.priority,
          source_ref: 'PRD Section 1',
        });
        if (req.type === 'functional') functionalCount++;
        else nonFunctionalCount++;
      } catch (error) {
        console.error('Failed to create requirement:', error);
      }
    }

    toast({
      title: 'Requirements generated',
      description: `${stubReqs.length} requirements added (${functionalCount} Functional, ${nonFunctionalCount} Non-Functional)`,
    });
  };

  const handleSave = async () => {
    if (!projectId || !formData.title.trim()) return;

    const tags = formData.tags.split(',').map((t) => t.trim()).filter(Boolean);

    if (editingReq) {
      try {
        await updateRequirement.mutateAsync({
          id: editingReq.id,
          projectId,
          updates: {
            title: formData.title,
            description: formData.description,
            source_ref: formData.source_ref,
            priority: formData.priority,
            tags: tags.length > 0 ? tags : null,
          },
        });
        toast({ title: 'Requirement updated' });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    } else {
      try {
        await createRequirement.mutateAsync({
          project_id: projectId,
          req_type: activeTab === 'out_of_scope' ? 'functional' : activeTab,
          title: formData.title,
          description: formData.description,
          source_ref: formData.source_ref,
          priority: formData.priority,
          tags: tags.length > 0 ? tags : undefined,
        });
        toast({ title: 'Requirement created' });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    }

    setDialogOpen(false);
    setEditingReq(null);
    setFormData({ title: '', description: '', source_ref: '', priority: 'p1', tags: '' });
  };

  const handleApprove = async (req: Requirement) => {
    try {
      await updateRequirement.mutateAsync({
        id: req.id,
        projectId: projectId!,
        updates: { status: 'approved' },
      });
      toast({ title: 'Requirement approved' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const openEditDialog = (req: Requirement) => {
    setEditingReq(req);
    setFormData({
      title: req.title,
      description: req.description || '',
      source_ref: req.source_ref || '',
      priority: req.priority,
      tags: req.tags?.join(', ') || '',
    });
    setDialogOpen(true);
  };

  const handleAddOutOfScope = async () => {
    if (!projectId || !oosFormData.item.trim()) return;

    try {
      await createOutOfScope.mutateAsync({
        projectId,
        item: oosFormData.item,
        reason: oosFormData.reason || undefined,
      });
      toast({ title: 'Out of scope item added' });
      setOosDialogOpen(false);
      setOosFormData({ item: '', reason: '' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleDeleteOutOfScope = async () => {
    if (!selectedOos || !projectId) return;

    try {
      await deleteOutOfScope.mutateAsync({ id: selectedOos.id, projectId });
      toast({ title: 'Out of scope item removed' });
      setDeleteOosDialogOpen(false);
      setSelectedOos(null);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Requirements</h1>
          <p className="text-muted-foreground">
            Manage functional, non-functional requirements and out-of-scope items
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateRequirements} disabled={createRequirement.isPending}>
            {createRequirement.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            Generate Requirements
          </Button>
          {activeTab !== 'out_of_scope' && (
            <Button
              onClick={() => {
                setEditingReq(null);
                setFormData({ title: '', description: '', source_ref: '', priority: 'p1', tags: '' });
                setDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Requirement
            </Button>
          )}
          {activeTab === 'out_of_scope' && (
            <Button onClick={() => setOosDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Out of Scope
            </Button>
          )}
        </div>
      </div>

      {/* Next Step CTA */}
      {hasApprovedFunctional && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="font-medium">Requirements approved!</p>
              <p className="text-sm text-muted-foreground">You can now generate the test strategy.</p>
            </div>
            <Button onClick={() => navigate(`/project/${projectId}/strategy`)}>
              Generate Test Strategy
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Out of Scope CTA - show when not on out_of_scope tab */}
      {activeTab !== 'out_of_scope' && (outOfScope?.length || 0) > 0 && (
        <Card className="bg-muted/50 border-muted">
          <CardContent className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2">
              <Ban className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {outOfScope?.length} item(s) marked as out of scope
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActiveTab('out_of_scope')}>
              View Out of Scope
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-0">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)}>
            <TabsList>
              <TabsTrigger value="functional">
                Functional
                <Badge variant="secondary" className="ml-2 text-xs">
                  {requirements?.filter(r => r.req_type === 'functional').length || 0}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="non_functional">
                Non-Functional
                <Badge variant="secondary" className="ml-2 text-xs">
                  {requirements?.filter(r => r.req_type === 'non_functional').length || 0}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="out_of_scope">
                <Ban className="w-4 h-4 mr-1" />
                Out of Scope
                <Badge variant="secondary" className="ml-2 text-xs">
                  {outOfScope?.length || 0}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="pt-6">
          {activeTab === 'out_of_scope' ? (
            // Out of Scope Tab
            outOfScopeLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : outOfScope?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Ban className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No out-of-scope items</h3>
                <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                  Add items that are explicitly excluded from the project scope.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">Item</TableHead>
                    <TableHead className="w-[40%]">Reason</TableHead>
                    <TableHead>Created</TableHead>
                    {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {outOfScope?.map((oos) => (
                    <TableRow key={oos.id}>
                      <TableCell className="font-medium">{oos.item}</TableCell>
                      <TableCell className="text-muted-foreground">{oos.reason || '—'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(oos.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => {
                              setSelectedOos(oos);
                              setDeleteOosDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : (
            // Requirements Tab
            isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredRequirements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ListChecks className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No {activeTab.replace('_', '-')} requirements yet</h3>
                <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                  Generate requirements from your PRD or add them manually.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead className="w-[30%]">Title</TableHead>
                    <TableHead className="w-[25%]">Description</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequirements.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-mono text-xs">
                        {req.id.slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell className="font-medium">
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <span className="cursor-pointer hover:text-primary">{req.title}</span>
                          </HoverCardTrigger>
                          <HoverCardContent className="w-80">
                            <div className="space-y-2">
                              <h4 className="font-semibold">{req.title}</h4>
                              <p className="text-sm text-muted-foreground">
                                {req.description || 'No description'}
                              </p>
                              {req.tags && req.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {req.tags.map((tag) => (
                                    <span key={tag} className="text-xs bg-muted px-2 py-0.5 rounded">
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm max-w-xs">
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <div className="max-h-16 overflow-y-auto cursor-pointer hover:text-foreground">
                              <span className="line-clamp-2">
                                {req.description || '—'}
                              </span>
                            </div>
                          </HoverCardTrigger>
                          <HoverCardContent className="w-96 max-h-80 overflow-y-auto">
                            <div className="space-y-2">
                              <h4 className="font-semibold">Full Description</h4>
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {req.description || 'No description provided'}
                              </p>
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      </TableCell>
                      <TableCell className="text-sm">{req.source_ref || '—'}</TableCell>
                      <TableCell>
                        <PriorityBadge priority={req.priority} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={req.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEditDialog(req)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          {canApprove && req.status === 'draft' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleApprove(req)}
                              className="text-emerald-600 hover:text-emerald-700"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Requirement Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingReq ? 'Edit Requirement' : 'Add Requirement'}</DialogTitle>
            <DialogDescription>
              {activeTab === 'functional' ? 'Functional' : 'Non-Functional'} Requirement
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Requirement title"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Source Reference</Label>
                <Input
                  value={formData.source_ref}
                  onChange={(e) => setFormData({ ...formData, source_ref: e.target.value })}
                  placeholder="PRD Section 1"
                />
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
            </div>
            <div className="space-y-2">
              <Label>Tags (comma-separated)</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="auth, security, core"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={createRequirement.isPending || updateRequirement.isPending}>
              {(createRequirement.isPending || updateRequirement.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Out of Scope Dialog */}
      <Dialog open={oosDialogOpen} onOpenChange={setOosDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Out of Scope Item</DialogTitle>
            <DialogDescription>
              Document items explicitly excluded from the project scope.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Item</Label>
              <Input
                value={oosFormData.item}
                onChange={(e) => setOosFormData({ ...oosFormData, item: e.target.value })}
                placeholder="e.g., Third-party integrations"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason (optional)</Label>
              <Textarea
                value={oosFormData.reason}
                onChange={(e) => setOosFormData({ ...oosFormData, reason: e.target.value })}
                placeholder="Why is this out of scope?"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOosDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddOutOfScope} disabled={createOutOfScope.isPending}>
              {createOutOfScope.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Out of Scope Confirmation */}
      <AlertDialog open={deleteOosDialogOpen} onOpenChange={setDeleteOosDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Out of Scope Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this item from the out of scope list?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOutOfScope}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
