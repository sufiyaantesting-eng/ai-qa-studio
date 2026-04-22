import { useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSourceFiles, useUploadSourceFile, useJiraIntake, useCreateJiraIntake, useDeleteJiraIntake, useProjectMembers } from '@/hooks/useProjectData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Upload, FileText, File, Loader2, Download, ExternalLink, ArrowRight, Sparkles, CheckCircle2, Clock, AlertCircle, Database, Trash2, Info, Eye, X } from 'lucide-react';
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
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { SOURCE_TYPE_OPTIONS, type SourceType, type AnalysisStatus, ProjectRole } from '@/types/database';

const fileIcons: Record<string, typeof FileText> = {
  'application/pdf': FileText,
  'application/msword': FileText,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': FileText,
  'text/plain': FileText,
  default: File,
};

const analysisStatusConfig: Record<AnalysisStatus, { label: string; icon: typeof Clock; color: string }> = {
  pending: { label: 'Pending', icon: Clock, color: 'bg-gray-100 text-gray-800' },
  analyzing: { label: 'Analyzing', icon: Loader2, color: 'bg-blue-100 text-blue-800' },
  indexed: { label: 'Parsed & Indexed', icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-800' },
  failed: { label: 'Failed', icon: AlertCircle, color: 'bg-red-100 text-red-800' },
};

const roleLabels: Record<ProjectRole, string> = {
  org_owner: 'Org Owner',
  project_admin: 'Project Admin',
  qa_lead: 'QA Lead',
  qa_engineer: 'QA Engineer',
  product_ba: 'Product/BA',
  viewer: 'Viewer',
};

export default function Sources() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: sourceFiles, isLoading, refetch: refetchFiles } = useSourceFiles(projectId);
  const { data: jiraIntakes, refetch: refetchJira } = useJiraIntake(projectId);
  const { data: members } = useProjectMembers(projectId);
  const uploadFile = useUploadSourceFile();
  const createJiraIntake = useCreateJiraIntake();
  const deleteJiraIntake = useDeleteJiraIntake();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [jiraTicketIds, setJiraTicketIds] = useState('');
  const [selectedSourceType, setSelectedSourceType] = useState<SourceType>('prd');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<{ id: string; storagePath: string; filename: string } | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;

    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('source-files')
        .remove([fileToDelete.storagePath]);

      if (storageError) {
        toast({ title: 'Delete failed', description: storageError.message, variant: 'destructive' });
        return;
      }

      // Delete from database
      const { error: dbError } = await supabase
        .from('source_files')
        .delete()
        .eq('id', fileToDelete.id);

      if (dbError) {
        toast({ title: 'Delete failed', description: dbError.message, variant: 'destructive' });
        return;
      }

      toast({ title: 'File deleted', description: `${fileToDelete.filename} has been removed.` });
      setDeleteDialogOpen(false);
      setFileToDelete(null);
      refetchFiles();
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
    }
  };

  const handleRemoveJiraTicket = async (ticketId: string, intakeId: string) => {
    try {
      const intake = jiraIntakes?.find(i => i.id === intakeId);
      if (!intake) return;

      const updatedTickets = intake.ticket_ids.filter(id => id !== ticketId);
      
      if (updatedTickets.length === 0) {
        // Delete the entire intake if no tickets left
        await deleteJiraIntake.mutateAsync({ id: intakeId, projectId: projectId! });
      } else {
        // Update with remaining tickets
        const { error } = await supabase
          .from('jira_intake')
          .update({ ticket_ids: updatedTickets })
          .eq('id', intakeId);
        if (error) throw error;
        refetchJira();
      }
      
      toast({ title: 'Ticket removed', description: `${ticketId} has been removed.` });
    } catch (error: any) {
      toast({ title: 'Remove failed', description: error.message, variant: 'destructive' });
    }
  };

  const getUploaderName = (uploaderId: string) => {
    const member = members?.find(m => m.user_id === uploaderId);
    if (member) {
      return roleLabels[member.role] || 'User';
    }
    return 'User';
  };

  // Extract filename without extension for display
  const getFilenameWithoutExtension = (filename: string) => {
    const lastDotIndex = filename.lastIndexOf('.');
    return lastDotIndex > 0 ? filename.substring(0, lastDotIndex) : filename;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'image/png',
      'image/jpeg',
    ];

    // Max 10MB
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Maximum file size is 10MB.',
        variant: 'destructive',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF, Word, Excel, TXT, JPG, or PNG file.',
        variant: 'destructive',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setPreviewFile(file);
    setPreviewDialogOpen(true);
  };

  const handleConfirmUpload = async () => {
    if (!previewFile || !projectId) return;

    try {
      // Check if file with same name exists to determine version
      // Compare filename (case-insensitive) to handle re-uploads
      const baseFilename = previewFile.name.toLowerCase();
      const existingFiles = sourceFiles?.filter(f => 
        f.filename.toLowerCase() === baseFilename
      ) || [];
      const nextVersion = existingFiles.length > 0 ? Math.max(...existingFiles.map(f => f.version || 1)) + 1 : 1;

      await uploadFile.mutateAsync({ 
        projectId, 
        file: previewFile, 
        version: nextVersion, 
        sourceType: selectedSourceType 
      });
      toast({ title: 'File uploaded', description: `${previewFile.name} has been uploaded successfully as v${nextVersion}.` });
      
      // Simulate analysis (MVP stub)
      setTimeout(async () => {
        const files = await supabase
          .from('source_files')
          .select('id')
          .eq('project_id', projectId)
          .order('uploaded_at', { ascending: false })
          .limit(1);
        
        if (files.data?.[0]) {
          await supabase
            .from('source_files')
            .update({ 
              analysis_status: 'indexed',
              indexed_at: new Date().toISOString(),
            })
            .eq('id', files.data[0].id);
          refetchFiles();
        }
      }, 2000);
    } catch (error: any) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
    }

    setPreviewDialogOpen(false);
    setPreviewFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const cancelPreview = () => {
    setPreviewDialogOpen(false);
    setPreviewFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = async (storagePath: string, filename: string) => {
    const { data, error } = await supabase.storage
      .from('source-files')
      .download(storagePath);

    if (error) {
      toast({ title: 'Download failed', description: error.message, variant: 'destructive' });
      return;
    }

    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJira = async () => {
    if (!projectId || !jiraTicketIds.trim()) return;

    const ticketIds = jiraTicketIds
      .split(/[,\n]/)
      .map(id => id.trim())
      .filter(Boolean);

    if (ticketIds.length === 0) {
      toast({ title: 'No ticket IDs', description: 'Please enter at least one Jira ticket ID.', variant: 'destructive' });
      return;
    }

    try {
      await createJiraIntake.mutateAsync({ projectId, ticketIds });
      setJiraTicketIds('');
      toast({ 
        title: 'Jira tickets imported', 
        description: `${ticketIds.length} ticket ID(s) have been saved. Jira integration coming soon!` 
      });
    } catch (error: any) {
      toast({ title: 'Import failed', description: error.message, variant: 'destructive' });
    }
  };

  const getFileIcon = (fileType: string | null) => {
    const Icon = fileIcons[fileType || 'default'] || fileIcons.default;
    return Icon;
  };

  const getSourceTypeLabel = (sourceType: string | null) => {
    const option = SOURCE_TYPE_OPTIONS.find(o => o.id === sourceType);
    return option?.label || 'Document';
  };

  const hasFiles = (sourceFiles?.length || 0) > 0;
  const indexedCount = sourceFiles?.filter(f => f.analysis_status === 'indexed').length || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Requirements Intake</h1>
          <p className="text-muted-foreground">
            Upload requirements documents and import Jira tickets
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedSourceType} onValueChange={(v) => setSelectedSourceType(v as SourceType)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Source type" />
            </SelectTrigger>
            <SelectContent>
              {SOURCE_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.png,.jpg,.jpeg"
            onChange={handleFileSelect}
            className="hidden"
          />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button onClick={() => fileInputRef.current?.click()} disabled={uploadFile.isPending}>
                  {uploadFile.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Document
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs p-3">
                <p className="text-sm font-semibold mb-1">Supported formats:</p>
                <p className="text-sm text-muted-foreground">PDF, Word (.doc, .docx), Excel (.xls, .xlsx), TXT, JPG, PNG</p>
                <p className="text-sm font-semibold mt-2">Max size:</p>
                <p className="text-sm text-muted-foreground">10 MB</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Analysis Status Summary */}
      {hasFiles && (
        <Card className="bg-muted/50">
          <CardContent className="flex items-center gap-4 py-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Database className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium">
                {indexedCount} of {sourceFiles?.length} files parsed & indexed
              </p>
              <p className="text-sm text-muted-foreground">
                Requirements have been analyzed into testable statements
              </p>
            </div>
            {indexedCount === sourceFiles?.length && indexedCount > 0 && (
              <Badge className="bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Analysis Complete
              </Badge>
            )}
          </CardContent>
        </Card>
      )}

      {/* Next Step CTA */}
      {hasFiles && indexedCount > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">Ready for next step?</p>
                <p className="text-sm text-muted-foreground">Generate clarification questions from your requirements</p>
              </div>
            </div>
            <Button asChild>
              <Link to={`/project/${projectId}/clarifications`}>
                Generate Clarifications
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Jira Import */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ExternalLink className="w-5 h-5" />
            Import from Jira
            <Badge variant="secondary" className="ml-2">Coming Soon</Badge>
          </CardTitle>
          <CardDescription>
            Enter Jira ticket IDs to import requirements (comma or newline separated)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="jira-ids">Ticket IDs</Label>
            <Textarea
              id="jira-ids"
              placeholder="PROJ-123, PROJ-456&#10;PROJ-789"
              value={jiraTicketIds}
              onChange={(e) => setJiraTicketIds(e.target.value)}
              rows={3}
            />
          </div>
          <Button 
            variant="outline" 
            onClick={handleImportJira} 
            disabled={createJiraIntake.isPending || !jiraTicketIds.trim()}
          >
            {createJiraIntake.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Ticket IDs
          </Button>

          {/* Saved Jira ticket IDs */}
          {jiraIntakes && jiraIntakes.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm font-medium mb-2">Saved Ticket IDs</p>
              <div className="flex flex-wrap gap-2">
                {jiraIntakes.map(intake => 
                  intake.ticket_ids.map((id) => (
                    <Badge key={`${intake.id}-${id}`} variant="outline" className="flex items-center gap-1 pr-1">
                      {id}
                      <button
                        onClick={() => handleRemoveJiraTicket(id, intake.id)}
                        className="ml-1 hover:bg-muted rounded p-0.5"
                        aria-label={`Remove ${id}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Source Files */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Uploaded Documents</CardTitle>
          <CardDescription>
            All uploaded requirements documents for this project
          </CardDescription>
          <div className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Supported formats:</span>{' '}
            PDF, Word (.doc, .docx), Excel (.xls, .xlsx), TXT, JPG, PNG{' '}
            <span className="mx-2">•</span>
            <span className="font-medium text-foreground">Max size:</span> 10 MB
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : sourceFiles?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No files uploaded yet</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                Upload your requirements documents to start generating clarification questions, requirements, and test cases.
              </p>
              <p className="text-muted-foreground text-xs mb-4">
                Supported: PDF, Word, Excel, TXT, JPG, PNG (max 10 MB)
              </p>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-4 h-4 mr-2" />
                Upload your first document
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Name</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Source Type</TableHead>
                  <TableHead>Analysis Status</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Uploaded By</TableHead>
                  <TableHead>Uploaded On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sourceFiles?.map((file) => {
                  const Icon = getFileIcon(file.file_type);
                  const status = analysisStatusConfig[file.analysis_status as AnalysisStatus] || analysisStatusConfig.pending;
                  const StatusIcon = status.icon;
                  return (
                    <TableRow key={file.id}>
                      <TableCell>
                        <Popover>
                          <PopoverTrigger asChild>
                            <div className="flex items-center gap-3 cursor-pointer hover:text-primary transition-colors">
                              <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                                <Icon className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <span className="font-medium">{getFilenameWithoutExtension(file.filename)}</span>
                            </div>
                          </PopoverTrigger>
                          <PopoverContent className="w-80">
                            <div className="space-y-2">
                              <p className="font-medium">{file.filename}</p>
                              <p className="text-sm text-muted-foreground">
                                {file.file_type === 'application/pdf' 
                                  ? 'PDF preview not available in MVP' 
                                  : 'Document preview not available in MVP'}
                              </p>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleDownload(file.storage_path, file.filename)}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download to view
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {file.file_type?.includes('pdf') ? 'PDF' : 
                           file.file_type?.includes('word') ? 'Word' :
                           file.file_type?.includes('text') ? 'TXT' :
                           file.file_type?.includes('image') ? 'Image' : 'Doc'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getSourceTypeLabel(file.source_type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={status.color}>
                          <StatusIcon className={`w-3 h-3 mr-1 ${file.analysis_status === 'analyzing' ? 'animate-spin' : ''}`} />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell>v{file.version}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getUploaderName(file.uploaded_by)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(file.uploaded_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(file.storage_path, file.filename)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => {
                              setFileToDelete({ id: file.id, storagePath: file.storage_path, filename: file.filename });
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{fileToDelete?.filename}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setFileToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteFile} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Upload</DialogTitle>
            <DialogDescription>Preview your file before uploading</DialogDescription>
          </DialogHeader>
          {previewFile && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className="w-12 h-12 rounded bg-background flex items-center justify-center">
                  <FileText className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{previewFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(previewFile.size / 1024).toFixed(1)} KB • {previewFile.type.split('/')[1]?.toUpperCase() || 'Document'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Source Type</Label>
                  <p className="font-medium">{SOURCE_TYPE_OPTIONS.find(o => o.id === selectedSourceType)?.label}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">File Size</Label>
                  <p className="font-medium">{(previewFile.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={cancelPreview}>
                  Cancel
                </Button>
                <Button onClick={handleConfirmUpload} disabled={uploadFile.isPending}>
                  {uploadFile.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
