import { Link, useLocation, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  MessageSquareMore,
  ListChecks,
  ClipboardList,
  TestTube2,
  GitBranch,
  Download,
  Settings,
  History,
  ChevronLeft,
  Bot,
  PlayCircle,
  Lightbulb,
  Plug,
  BarChart3,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProject } from '@/hooks/useProjects';
import { Badge } from '@/components/ui/badge';
import type { ModuleId } from '@/types/database';

// Smart IMS branding logo placeholder
function SmartIMSLogo() {
  return (
    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
      <span className="text-primary-foreground font-bold text-sm">SI</span>
    </div>
  );
}

interface NavItem {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  moduleId?: ModuleId;
  comingSoon?: boolean;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '' },
  { icon: FileText, label: 'Requirements Intake', path: '/sources', moduleId: 'requirements_intake' },
  { icon: MessageSquareMore, label: 'Clarifications', path: '/clarifications', moduleId: 'clarifications' },
  { icon: ListChecks, label: 'Requirements', path: '/requirements', moduleId: 'requirements_functional' },
  { icon: ClipboardList, label: 'Test Strategy', path: '/strategy', moduleId: 'test_strategy' },
  { icon: TestTube2, label: 'Test Scenarios/Cases', path: '/test-cases', moduleId: 'test_scenarios' },
  { icon: GitBranch, label: 'Traceability', path: '/traceability', moduleId: 'traceability' },
  { icon: Download, label: 'Exports', path: '/exports', moduleId: 'exports' },
  { icon: Bot, label: 'Automation', path: '/automation', moduleId: 'automation', comingSoon: true },
  { icon: PlayCircle, label: 'Execution Runs', path: '/execution', moduleId: 'execution', comingSoon: true },
  { icon: Lightbulb, label: 'Insights & Defects', path: '/insights', moduleId: 'insights', comingSoon: true },
  { icon: Plug, label: 'Integrations', path: '/integrations', moduleId: 'integrations', comingSoon: true },
  { icon: BarChart3, label: 'Metrics', path: '/metrics', moduleId: 'metrics' },
  { icon: History, label: 'Audit Log', path: '/audit' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export function ProjectSidebar() {
  const { projectId } = useParams<{ projectId: string }>();
  const location = useLocation();
  const { data: project } = useProject(projectId);

  const basePath = `/project/${projectId}`;
  
  // Get enabled modules from project, default to all if not set
  const enabledModules = project?.enabled_modules || [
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

  // Filter nav items based on enabled modules
  const filteredNavItems = navItems.filter((item) => {
    if (!item.moduleId) return true; // Always show items without moduleId (Dashboard, Audit, Settings)
    return enabledModules.includes(item.moduleId);
  });

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen">
      <div className="p-4 border-b border-sidebar-border">
        <Link
          to="/projects"
          className="flex items-center gap-2 text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors text-sm mb-3"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Projects
        </Link>
        <div className="flex items-center gap-3">
          <SmartIMSLogo />
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-sidebar-foreground truncate">
              {project?.name || 'Loading...'}
            </h2>
            <p className="text-xs text-sidebar-foreground/60 capitalize">
              {project?.domain_template || 'Web'} Project
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {filteredNavItems.map((item) => {
          const fullPath = `${basePath}${item.path}`;
          const isActive =
            item.path === ''
              ? location.pathname === basePath || location.pathname === `${basePath}/`
              : location.pathname.startsWith(fullPath);

          return (
            <Link
              key={item.path}
              to={fullPath}
              className={cn(
                'nav-link',
                isActive && 'nav-link-active',
                item.comingSoon && 'opacity-70'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="flex-1">{item.label}</span>
              {item.comingSoon && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 bg-sidebar-accent border-sidebar-border">
                  <Lock className="w-2.5 h-2.5 mr-0.5" />
                  Soon
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2 text-xs text-sidebar-foreground/50">
          <span className="font-semibold text-sidebar-foreground/70">Smart IMS</span>
          <span>•</span>
          <span>QA Studio v1.0</span>
        </div>
      </div>
    </aside>
  );
}
