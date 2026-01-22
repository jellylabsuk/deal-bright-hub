import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useData } from '@/contexts/DataContext';

interface AddNoteDialogProps {
  rfqId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddNoteDialog({ rfqId, open, onOpenChange }: AddNoteDialogProps) {
  const { createNote } = useData();
  const [content, setContent] = useState('');
  const [isInternal, setIsInternal] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    createNote({
      rfqId,
      content: content.trim(),
      isInternal,
    });

    setContent('');
    setIsInternal(true);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Note</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content">Note *</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter your note..."
              rows={5}
              required
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="internal">Internal Note</Label>
              <p className="text-xs text-muted-foreground">
                Internal notes are only visible to team members
              </p>
            </div>
            <Switch
              id="internal"
              checked={isInternal}
              onCheckedChange={setIsInternal}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!content.trim()}>Add Note</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
