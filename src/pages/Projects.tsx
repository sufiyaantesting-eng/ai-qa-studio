import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProjects, useOrgs, useCreateOrg, useCreateProject } from '@/hooks/useProjects';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus,
  Folder,
  Globe,
  Smartphone,
  Server,
  LogOut,
  Building2,
  Loader2,
} from 'lucide-react';
import type { DomainTemplate, ModuleId } from '@/types/database';
import { MODULE_OPTIONS } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

const domainIcons = {
  web: Globe,
  api: Server,
  mobile: Smartphone,
};

// Smart IMS branding
function SmartIMSLogo() {
  return (
    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
      <span className="text-primary-foreground font-bold text-lg">SI</span>
    </div>
  );
}

export default function Projects() {
  const { user, signOut } = useAuth();
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { data: orgs, isLoading: orgsLoading } = useOrgs();
  const createOrg = useCreateOrg();
  const createProject = useCreateProject();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [orgDialogOpen, setOrgDialogOpen] = useState(false);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    org_id: '',
    domain_template: 'web' as DomainTemplate,
    test_stack: '',
    enabled_modules: MODULE_OPTIONS.map(m => m.id) as ModuleId[],
  });

  const handleCreateOrg = async () => {
    if (!newOrgName.trim()) return;
    
    try {
      await createOrg.mutateAsync(newOrgName);
      setNewOrgName('');
      setOrgDialogOpen(false);
      toast({ title: 'Organization created', description: 'Your new organization is ready.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleCreateProject = async () => {
    if (!newProject.name.trim() || !newProject.org_id) return;
    
    try {
      const project = await createProject.mutateAsync({
        name: newProject.name,
        description: newProject.description || undefined,
        org_id: newProject.org_id,
        domain_template: newProject.domain_template,
        test_stack: newProject.test_stack || undefined,
        enabled_modules: newProject.enabled_modules,
      });
      setNewProject({ 
        name: '', 
        description: '', 
        org_id: '', 
        domain_template: 'web', 
        test_stack: '',
        enabled_modules: MODULE_OPTIONS.map(m => m.id) as ModuleId[],
      });
      setProjectDialogOpen(false);
      toast({ title: 'Project created', description: 'Your new project is ready.' });
      navigate(`/project/${project.id}`);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const toggleModule = (moduleId: ModuleId) => {
    setNewProject(prev => ({
      ...prev,
      enabled_modules: prev.enabled_modules.includes(moduleId)
        ? prev.enabled_modules.filter(m => m !== moduleId)
        : [...prev.enabled_modules, moduleId],
    }));
  };

  // For MVP, use first org automatically if only one exists
  const defaultOrg = orgs?.length === 1 ? orgs[0] : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SmartIMSLogo />
            <div>
              <h1 className="font-bold text-lg">Smart IMS - QA Studio</h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Organizations Section - Simplified for MVP */}
        {!defaultOrg && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-muted-foreground" />
                Workspace
              </h2>
              <Dialog open={orgDialogOpen} onOpenChange={setOrgDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Workspace
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Workspace</DialogTitle>
                    <DialogDescription>
                      Set up your workspace to start creating QA projects.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="org-name">Workspace Name</Label>
                      <Input
                        id="org-name"
                        placeholder="My Company"
                        value={newOrgName}
                        onChange={(e) => setNewOrgName(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOrgDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateOrg} disabled={createOrg.isPending}>
                      {createOrg.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Create
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {orgsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : orgs?.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Building2 className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">No workspace yet</p>
                  <Button variant="outline" onClick={() => setOrgDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create your workspace
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="flex flex-wrap gap-2">
                {orgs?.map((org) => (
                  <div
                    key={org.id}
                    className="px-4 py-2 bg-secondary rounded-lg text-sm font-medium"
                  >
                    {org.name}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Projects Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Folder className="w-5 h-5 text-muted-foreground" />
              Projects
            </h2>
            <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
              <DialogTrigger asChild>
                <Button disabled={!orgs?.length}>
                  <Plus className="w-4 h-4 mr-2" />
                  New Project
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Project</DialogTitle>
                  <DialogDescription>
                    Set up a new QA project to start generating test artifacts.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {/* Org selection only if multiple orgs */}
                  {!defaultOrg && (
                    <div className="space-y-2">
                      <Label htmlFor="project-org">Workspace</Label>
                      <Select
                        value={newProject.org_id}
                        onValueChange={(v) => setNewProject({ ...newProject, org_id: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select workspace" />
                        </SelectTrigger>
                        <SelectContent>
                          {orgs?.map((org) => (
                            <SelectItem key={org.id} value={org.id}>
                              {org.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="project-name">Project Name</Label>
                    <Input
                      id="project-name"
                      placeholder="E-commerce Platform QA"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="project-desc">Description</Label>
                    <Textarea
                      id="project-desc"
                      placeholder="Brief description of what you're testing..."
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Domain Template</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['web', 'api', 'mobile'] as DomainTemplate[]).map((domain) => {
                        const Icon = domainIcons[domain];
                        return (
                          <button
                            key={domain}
                            type="button"
                            onClick={() => setNewProject({ ...newProject, domain_template: domain })}
                            className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                              newProject.domain_template === domain
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <Icon className="w-6 h-6" />
                            <span className="text-sm font-medium capitalize">{domain}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="project-stack">Testing Stack (optional)</Label>
                    <Input
                      id="project-stack"
                      placeholder="Playwright, Jest, Cypress..."
                      value={newProject.test_stack}
                      onChange={(e) => setNewProject({ ...newProject, test_stack: e.target.value })}
                    />
                  </div>

                  {/* Module Selection */}
                  <div className="space-y-3">
                    <Label>Select Modules</Label>
                    <p className="text-sm text-muted-foreground">
                      Choose which modules to enable for this project
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {MODULE_OPTIONS.map((module) => (
                        <div
                          key={module.id}
                          className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                            newProject.enabled_modules.includes(module.id)
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => toggleModule(module.id)}
                        >
                          <Checkbox
                            id={module.id}
                            checked={newProject.enabled_modules.includes(module.id)}
                            onCheckedChange={() => toggleModule(module.id)}
                          />
                          <label
                            htmlFor={module.id}
                            className="text-sm font-medium cursor-pointer flex-1"
                          >
                            {module.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setProjectDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      // Auto-select first org for MVP simplification
                      if (defaultOrg && !newProject.org_id) {
                        setNewProject(prev => ({ ...prev, org_id: defaultOrg.id }));
                      }
                      handleCreateProject();
                    }}
                    disabled={createProject.isPending || !newProject.name || (!newProject.org_id && !defaultOrg)}
                  >
                    {createProject.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Project
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {projectsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : projects?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Folder className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
                <p className="text-muted-foreground text-center mb-4 max-w-sm">
                  {orgs?.length
                    ? 'Create your first project to start generating QA artifacts from your requirements.'
                    : 'Create a workspace first, then you can add projects.'}
                </p>
                {orgs?.length ? (
                  <Button onClick={() => setProjectDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create your first project
                  </Button>
                ) : (
                  <Button onClick={() => setOrgDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create a workspace
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects?.map((project) => {
                const Icon = domainIcons[project.domain_template];
                const enabledCount = project.enabled_modules?.length || 0;
                return (
                  <Card
                    key={project.id}
                    className="card-hover cursor-pointer"
                    onClick={() => navigate(`/project/${project.id}`)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {enabledCount} modules
                        </span>
                      </div>
                      <CardTitle className="text-lg mt-3">{project.name}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {project.description || 'No description'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="capitalize">{project.domain_template}</span>
                        {project.test_stack && (
                          <>
                            <span>•</span>
                            <span className="truncate">{project.test_stack}</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
