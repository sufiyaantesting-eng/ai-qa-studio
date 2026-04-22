import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bot, Code2, GitBranch, Play, Lock, Sparkles } from 'lucide-react';

export default function Automation() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Automation
            <Badge variant="secondary" className="ml-2">
              <Lock className="w-3 h-3 mr-1" />
              Coming Soon
            </Badge>
          </h1>
          <p className="text-muted-foreground">
            Generate automation scripts and manage CI/CD integrations
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Code2 className="w-5 h-5 text-muted-foreground" />
              Script Generation
            </CardTitle>
            <CardDescription>
              AI-powered automation script generation from test cases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Generate Playwright, Cypress, or Selenium scripts from your approved test cases
              </p>
              <Button disabled variant="outline">
                Generate Scripts
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-muted-foreground" />
              Repository Linkage
            </CardTitle>
            <CardDescription>
              Connect to your Git repository for PR-based automation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <GitBranch className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Link your automation repository and create PRs directly from test cases
              </p>
              <Button disabled variant="outline">
                Connect Repository
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bot className="w-5 h-5 text-muted-foreground" />
              Automation Scaffolding
            </CardTitle>
            <CardDescription>
              Generate project structure and boilerplate code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Generate complete automation project structure with page objects and utilities
              </p>
              <Button disabled variant="outline">
                Generate Scaffold
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Play className="w-5 h-5 text-muted-foreground" />
              CI/CD Integration
            </CardTitle>
            <CardDescription>
              Configure automated test execution pipelines
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Play className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Set up CI/CD pipelines with GitHub Actions, GitLab CI, or Azure DevOps
              </p>
              <Button disabled variant="outline">
                Configure Pipeline
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
