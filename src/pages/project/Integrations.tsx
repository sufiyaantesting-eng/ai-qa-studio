import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plug, Cloud, Github, Gitlab, Lock, ExternalLink } from 'lucide-react';

const integrations = [
  {
    name: 'Azure DevOps',
    description: 'Sync test cases and requirements with Azure DevOps work items',
    icon: Cloud,
    status: 'coming_soon',
  },
  {
    name: 'GitHub',
    description: 'Link test automation to GitHub repositories and PRs',
    icon: Github,
    status: 'coming_soon',
  },
  {
    name: 'GitLab',
    description: 'Integrate with GitLab CI/CD and issue tracking',
    icon: Gitlab,
    status: 'coming_soon',
  },
  {
    name: 'Bitbucket',
    description: 'Connect to Bitbucket repositories and pipelines',
    icon: ExternalLink,
    status: 'coming_soon',
  },
  {
    name: 'Jenkins',
    description: 'Trigger test runs from Jenkins pipelines',
    icon: Cloud,
    status: 'coming_soon',
  },
  {
    name: 'BrowserStack',
    description: 'Run tests on BrowserStack cloud infrastructure',
    icon: Cloud,
    status: 'coming_soon',
  },
  {
    name: 'Sauce Labs',
    description: 'Execute tests on Sauce Labs cloud platform',
    icon: Cloud,
    status: 'coming_soon',
  },
  {
    name: 'TestRail',
    description: 'Export test cases and sync results with TestRail',
    icon: ExternalLink,
    status: 'coming_soon',
  },
];

export default function Integrations() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Integrations
            <Badge variant="secondary" className="ml-2">
              <Lock className="w-3 h-3 mr-1" />
              Coming Soon
            </Badge>
          </h1>
          <p className="text-muted-foreground">
            Connect with your favorite tools and platforms
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {integrations.map((integration) => {
          const Icon = integration.icon;
          return (
            <Card key={integration.name} className="border-dashed">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  {integration.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {integration.description}
                </p>
                <Button disabled variant="outline" size="sm" className="w-full">
                  <Plug className="w-4 h-4 mr-2" />
                  Connect
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
