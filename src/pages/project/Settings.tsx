import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useProject, useProjectRole, useUpdateProject } from '@/hooks/useProjects';
import {
  useProjectMembers,
  useAddProjectMember,
  useUpdateProjectMember,
  useRemoveProjectMember,
  useSearchUsers,
} from '@/hooks/useProjectData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Settings, Users, Plus, Loader2, Trash2, Edit, Save, X, Search, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { ProjectRole, ProjectMember, DomainTemplate, ModuleId } from '@/types/database';

const roleLabels: Record<ProjectRole, string> = {
  org_owner: 'Org Owner',
  project_admin: 'Project Admin',
  qa_lead: 'QA Lead',
  qa_engineer: 'QA Engineer',
  product_ba: 'Product/BA',
  viewer: 'Viewer',
};

const roleColors: Record<ProjectRole, string> = {
  org_owner: 'bg-purple-100 text-purple-800',
  project_admin: 'bg-blue-100 text-blue-800',
  qa_lead: 'bg-emerald-100 text-emerald-800',
  qa_engineer: 'bg-teal-100 text-teal-800',
  product_ba: 'bg-amber-100 text-amber-800',
  viewer: 'bg-gray-100 text-gray-800',
};

const moduleLabels: Record<ModuleId, string> = {
  requirements_intake: 'Requirements Intake',
  clarifications: 'Clarifications',
  requirements_functional: 'Requirements (Functional)',
  requirements_nonfunctional: 'Requirements (Non-Functional)',
  test_strategy: 'Test Strategy',
  test_scenarios: 'Test Scenarios/Cases',
  traceability: 'Traceability',
  exports: 'Exports',
  automation: 'Automation',
  execution: 'Execution Runs',
  insights: 'Insights & Defects',
  integrations: 'Integrations',
  metrics: 'Metrics',
};

const allModules: ModuleId[] = [
  'requirements_intake',
  'clarifications',
  'requirements_functional',
  'requirements_nonfunctional',
  'test_strategy',
  'test_scenarios',
  'traceability',
  'exports',
  'automation',
  'execution',
  'insights',
  'integrations',
  'metrics',
];

export default function ProjectSettings() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: project } = useProject(projectId);
  const { data: userRole } = useProjectRole(projectId);
  const { data: members, isLoading } = useProjectMembers(projectId);
  const updateProject = useUpdateProject();
  const addMember = useAddProjectMember();
  const updateMember = useUpdateProjectMember();
  const removeMember = useRemoveProjectMember();
  const { toast } = useToast();

  const [isEditingProject, setIsEditingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    domain_template: 'web' as DomainTemplate,
    test_stack: '',
    enabled_modules: [] as ModuleId[],
  });

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<ProjectMember | null>(null);
  const [newMember, setNewMember] = useState({ user_id: '', role: 'viewer' as ProjectRole });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<{ user_id: string; username: string; display_name: string | null } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const { data: searchResults, isLoading: isSearching } = useSearchUsers(searchTerm);

  const isAdmin = ['org_owner', 'project_admin'].includes(userRole || '');

  useEffect(() => {
    if (project) {
      setProjectForm({
        name: project.name,
        description: project.description || '',
        domain_template: project.domain_template,
        test_stack: project.test_stack || '',
        enabled_modules: (project.enabled_modules as ModuleId[]) || allModules,
      });
    }
  }, [project]);

  const handleSaveProject = async () => {
    if (!projectId) return;

    try {
      await updateProject.mutateAsync({
        id: projectId,
        updates: {
          name: projectForm.name,
          description: projectForm.description || null,
          domain_template: projectForm.domain_template,
          test_stack: projectForm.test_stack || null,
          enabled_modules: projectForm.enabled_modules,
        },
      });
      toast({ title: 'Project updated' });
      setIsEditingProject(false);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const toggleModule = (moduleId: ModuleId) => {
    setProjectForm(prev => ({
      ...prev,
      enabled_modules: prev.enabled_modules.includes(moduleId)
        ? prev.enabled_modules.filter(m => m !== moduleId)
        : [...prev.enabled_modules, moduleId],
    }));
  };

  const handleAddMember = async () => {
    if (!projectId || !selectedUser) return;

    try {
      await addMember.mutateAsync({
        project_id: projectId,
        user_id: selectedUser.user_id,
        role: newMember.role,
      });
      toast({ title: 'Member added' });
      setAddDialogOpen(false);
      setNewMember({ user_id: '', role: 'viewer' });
      setSelectedUser(null);
      setSearchTerm('');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedMember) return;

    try {
      await updateMember.mutateAsync({
        id: selectedMember.id,
        role: selectedMember.role,
      });
      toast({ title: 'Role updated' });
      setEditDialogOpen(false);
      setSelectedMember(null);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleRemoveMember = async () => {
    if (!selectedMember || !projectId) return;

    try {
      await removeMember.mutateAsync({ id: selectedMember.id, projectId });
      toast({ title: 'Member removed' });
      setDeleteDialogOpen(false);
      setSelectedMember(null);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Project Settings</h1>
        <p className="text-muted-foreground">Manage project configuration and team members</p>
      </div>

      {/* Project Info */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Project Details
            </CardTitle>
            <CardDescription>Configure project name, description, and modules</CardDescription>
          </div>
          {isAdmin && !isEditingProject && (
            <Button variant="outline" onClick={() => setIsEditingProject(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          {isEditingProject && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditingProject(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSaveProject} disabled={updateProject.isPending}>
                {updateProject.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditingProject ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Project Name</Label>
                  <Input
                    value={projectForm.name}
                    onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Domain Template</Label>
                  <Select
                    value={projectForm.domain_template}
                    onValueChange={(v) => setProjectForm({ ...projectForm, domain_template: v as DomainTemplate })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="web">Web Application</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                      <SelectItem value="mobile">Mobile</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  placeholder="Project description"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Testing Stack</Label>
                <Input
                  value={projectForm.test_stack}
                  onChange={(e) => setProjectForm({ ...projectForm, test_stack: e.target.value })}
                  placeholder="e.g., Playwright, Jest, Cypress"
                />
              </div>
              <div className="space-y-3">
                <Label>Enabled Modules</Label>
                <div className="grid grid-cols-2 gap-3">
                  {allModules.map((moduleId) => (
                    <div key={moduleId} className="flex items-center space-x-2">
                      <Checkbox
                        id={moduleId}
                        checked={projectForm.enabled_modules.includes(moduleId)}
                        onCheckedChange={() => toggleModule(moduleId)}
                      />
                      <label
                        htmlFor={moduleId}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {moduleLabels[moduleId]}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground">Project Name</Label>
                  <p className="font-medium">{project?.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Domain Template</Label>
                  <p className="font-medium capitalize">{project?.domain_template}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Description</Label>
                  <p className="font-medium">{project?.description || 'No description'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Testing Stack</Label>
                  <p className="font-medium">{project?.test_stack || 'Not specified'}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Enabled Modules</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {((project?.enabled_modules as ModuleId[]) || allModules).map((moduleId) => (
                    <Badge key={moduleId} variant="secondary">
                      {moduleLabels[moduleId] || moduleId}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Team Members */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5" />
              Team Members
            </CardTitle>
            <CardDescription>Manage who has access to this project</CardDescription>
          </div>
          {isAdmin && (
            <Button onClick={() => setAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Member
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : members?.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No team members yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
              {members?.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-mono text-sm">
                      {member.member_id || 'MBR-0001'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {member.profiles?.display_name || member.profiles?.username || '—'}
                        </span>
                        {member.profiles?.username && (
                          <span className="text-xs text-muted-foreground">
                            @{member.profiles.username}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={roleColors[member.role]} variant="secondary">
                        {roleLabels[member.role]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(member.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedMember(member);
                              setEditDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => {
                              setSelectedMember(member);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Member Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={(open) => {
        setAddDialogOpen(open);
        if (!open) {
          setSearchTerm('');
          setSelectedUser(null);
          setNewMember({ user_id: '', role: 'viewer' });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
            <DialogDescription>
              Search for a user by name or username to add them to this project.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Search User</Label>
              <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={searchOpen}
                    className="w-full justify-between"
                  >
                    {selectedUser ? (
                      <span>
                        {selectedUser.display_name || selectedUser.username}
                        <span className="text-muted-foreground ml-2">@{selectedUser.username}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Search by name or username...</span>
                    )}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="Type to search users..." 
                      value={searchTerm}
                      onValueChange={setSearchTerm}
                    />
                    <CommandList>
                      {isSearching && (
                        <div className="flex items-center justify-center py-6">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!isSearching && searchTerm.length < 2 && (
                        <CommandEmpty>Type at least 2 characters to search...</CommandEmpty>
                      )}
                      {!isSearching && searchTerm.length >= 2 && (!searchResults || searchResults.length === 0) && (
                        <CommandEmpty>No users found.</CommandEmpty>
                      )}
                      {!isSearching && searchResults && searchResults.length > 0 && (
                        <CommandGroup heading="Users">
                          {searchResults.map((user) => (
                            <CommandItem
                              key={user.user_id}
                              value={user.user_id}
                              onSelect={() => {
                                setSelectedUser(user);
                                setSearchOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${
                                  selectedUser?.user_id === user.user_id ? 'opacity-100' : 'opacity-0'
                                }`}
                              />
                              <div className="flex flex-col">
                                <span>{user.display_name || user.username}</span>
                                <span className="text-xs text-muted-foreground">@{user.username}</span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Search by first name, last name, or username (e.g., "john", "lakshmi", "ganesh")
              </p>
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={newMember.role}
                onValueChange={(v) => setNewMember({ ...newMember, role: v as ProjectRole })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddMember} disabled={addMember.isPending || !selectedUser}>
              {addMember.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Add Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
            <DialogDescription>Change the role for this team member.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Role</Label>
            <Select
              value={selectedMember?.role}
              onValueChange={(v) =>
                selectedMember && setSelectedMember({ ...selectedMember, role: v as ProjectRole })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(roleLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateRole} disabled={updateMember.isPending}>
              {updateMember.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this member from the project? They will lose access
              immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveMember}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
