import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Lock, Globe } from 'lucide-react';
import { format } from 'date-fns';
import { Note } from '@/types';
import AddNoteDialog from './AddNoteDialog';

interface NotesListProps {
  rfqId: string;
  notes: Note[];
  canEdit: boolean;
}

export default function NotesList({ rfqId, notes, canEdit }: NotesListProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const sortedNotes = [...notes].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Notes ({notes.length})</h3>
        {canEdit && (
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Note
          </Button>
        )}
      </div>

      {notes.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          No notes yet. Add notes to keep track of important information.
        </p>
      ) : (
        <div className="space-y-3">
          {sortedNotes.map(note => (
            <div 
              key={note.id} 
              className="p-4 rounded-lg border bg-card"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{note.authorName}</span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(note.createdAt), 'MMM d, yyyy • h:mm a')}
                  </span>
                </div>
                <Badge variant={note.isInternal ? 'secondary' : 'outline'} className="gap-1 text-xs">
                  {note.isInternal ? (
                    <>
                      <Lock className="h-3 w-3" /> Internal
                    </>
                  ) : (
                    <>
                      <Globe className="h-3 w-3" /> Shared
                    </>
                  )}
                </Badge>
              </div>
              <p className="text-sm whitespace-pre-wrap">{note.content}</p>
            </div>
          ))}
        </div>
      )}

      <AddNoteDialog
        rfqId={rfqId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
