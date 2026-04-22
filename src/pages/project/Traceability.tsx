import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  useRequirements,
  useTestCases,
  useReqCaseLinks,
  useCreateReqCaseLink,
  useDeleteReqCaseLink,
} from '@/hooks/useProjectData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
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
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GitBranch, Link2, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Traceability() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: requirements, isLoading: reqLoading } = useRequirements(projectId);
  const { data: testCases, isLoading: tcLoading } = useTestCases(projectId);
  const { data: links, isLoading: linksLoading } = useReqCaseLinks(projectId);
  const createLink = useCreateReqCaseLink();
  const deleteLink = useDeleteReqCaseLink();
  const { toast } = useToast();

  const [selectedReq, setSelectedReq] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isLoading = reqLoading || tcLoading || linksLoading;

  const getLinkedCases = (reqId: string) => {
    const linkedCaseIds = links?.filter((l) => l.requirement_id === reqId).map((l) => l.test_case_id) || [];
    return testCases?.filter((tc) => linkedCaseIds.includes(tc.id)) || [];
  };

  const handleToggleLink = async (reqId: string, tcId: string) => {
    const existingLink = links?.find((l) => l.requirement_id === reqId && l.test_case_id === tcId);

    if (existingLink) {
      try {
        await deleteLink.mutateAsync(existingLink.id);
        toast({ title: 'Link removed' });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    } else {
      try {
        await createLink.mutateAsync({ requirement_id: reqId, test_case_id: tcId });
        toast({ title: 'Link created' });
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    }
  };

  const isLinked = (reqId: string, tcId: string) => {
    return links?.some((l) => l.requirement_id === reqId && l.test_case_id === tcId) || false;
  };

  const openLinkDialog = (reqId: string) => {
    setSelectedReq(reqId);
    setDialogOpen(true);
  };

  const selectedRequirement = requirements?.find((r) => r.id === selectedReq);

  const totalReqs = requirements?.length || 0;
  const coveredReqs = requirements?.filter((r) => getLinkedCases(r.id).length > 0).length || 0;
  const coveragePercent = totalReqs > 0 ? Math.round((coveredReqs / totalReqs) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Traceability Matrix</h1>
          <p className="text-muted-foreground">
            Link requirements to test cases and identify coverage gaps
          </p>
        </div>
      </div>

      {/* Coverage Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <GitBranch className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{coveragePercent}%</div>
                <p className="text-sm text-muted-foreground">Coverage</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{coveredReqs}</div>
                <p className="text-sm text-muted-foreground">Covered Requirements</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{totalReqs - coveredReqs}</div>
                <p className="text-sm text-muted-foreground">Gaps</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Requirements Coverage</CardTitle>
          <CardDescription>
            Click on a requirement to link or unlink test cases
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : requirements?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <GitBranch className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No requirements to trace</h3>
              <p className="text-muted-foreground text-sm">
                Create requirements first, then link them to test cases.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Requirement</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Linked Test Cases</TableHead>
                  <TableHead>Coverage</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requirements?.map((req) => {
                  const linkedCases = getLinkedCases(req.id);
                  const hasCoverage = linkedCases.length > 0;

                  return (
                    <TableRow key={req.id}>
                      <TableCell 
                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => openLinkDialog(req.id)}
                      >
                        <div>
                          <div className="font-medium text-primary hover:underline">{req.title}</div>
                          <div className="text-xs text-muted-foreground font-mono">
                            {req.id.slice(0, 8).toUpperCase()}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">Click to link/unlink test cases</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {req.req_type.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={req.priority} />
                      </TableCell>
                      <TableCell
                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => openLinkDialog(req.id)}
                      >
                        <div className="flex flex-wrap gap-1">
                          {linkedCases.length === 0 ? (
                            <span className="text-muted-foreground text-sm italic">Click to add...</span>
                          ) : (
                            linkedCases.slice(0, 3).map((tc) => (
                              <Badge key={tc.id} variant="secondary" className="text-xs">
                                TC-{tc.id.slice(0, 4)}
                              </Badge>
                            ))
                          )}
                          {linkedCases.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{linkedCases.length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {hasCoverage ? (
                          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                            Covered
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                            Gap
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openLinkDialog(req.id)}>
                          <Link2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Link Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link Test Cases</DialogTitle>
            <DialogDescription>
              {selectedRequirement?.title}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-2 py-4">
              {testCases?.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No test cases available. Create test cases first.
                </p>
              ) : (
                testCases?.map((tc) => (
                  <div
                    key={tc.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted cursor-pointer"
                    onClick={() => selectedReq && handleToggleLink(selectedReq, tc.id)}
                  >
                    <Checkbox
                      checked={selectedReq ? isLinked(selectedReq, tc.id) : false}
                      onCheckedChange={() => {}}
                    />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{tc.title}</div>
                      <div className="text-xs text-muted-foreground">
                        TC-{tc.id.slice(0, 6).toUpperCase()} • {tc.suite || 'No suite'}
                      </div>
                    </div>
                    <PriorityBadge priority={tc.priority} />
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button onClick={() => setDialogOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
