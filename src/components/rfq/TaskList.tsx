import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Plus, User, Calendar } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { cn } from '@/lib/utils';
import { Task } from '@/types';
import { useData } from '@/contexts/DataContext';
import AddTaskDialog from './AddTaskDialog';

interface TaskListProps {
  rfqId: string;
  tasks: Task[];
  canEdit: boolean;
}

export default function TaskList({ rfqId, tasks, canEdit }: TaskListProps) {
  const { toggleTaskComplete } = useData();
  const [dialogOpen, setDialogOpen] = useState(false);

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Tasks ({tasks.length})</h3>
        {canEdit && (
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Task
          </Button>
        )}
      </div>

      {tasks.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          No tasks yet. Add tasks to track work on this RFQ.
        </p>
      ) : (
        <div className="space-y-4">
          {pendingTasks.length > 0 && (
            <div className="space-y-2">
              {pendingTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={() => toggleTaskComplete(task.id)}
                  canEdit={canEdit}
                />
              ))}
            </div>
          )}

          {completedTasks.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Completed ({completedTasks.length})
              </p>
              {completedTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={() => toggleTaskComplete(task.id)}
                  canEdit={canEdit}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <AddTaskDialog
        rfqId={rfqId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}

function TaskItem({ task, onToggle, canEdit }: { task: Task; onToggle: () => void; canEdit: boolean }) {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !task.completed;
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate));

  return (
    <div 
      className={cn(
        'flex items-start gap-3 p-3 rounded-lg border transition-colors',
        task.completed && 'bg-muted/30',
        isOverdue && 'border-destructive/50 bg-destructive/5'
      )}
    >
      <Checkbox 
        checked={task.completed} 
        onCheckedChange={onToggle}
        disabled={!canEdit}
        className="mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <p className={cn('font-medium', task.completed && 'line-through text-muted-foreground')}>
          {task.title}
        </p>
        {task.description && (
          <p className="text-sm text-muted-foreground mt-0.5">{task.description}</p>
        )}
        <div className="flex flex-wrap gap-2 mt-2">
          {task.assigneeName && (
            <Badge variant="outline" className="gap-1 text-xs">
              <User className="h-3 w-3" /> {task.assigneeName}
            </Badge>
          )}
          {task.dueDate && (
            <Badge 
              variant={isOverdue ? 'destructive' : isDueToday ? 'default' : 'outline'}
              className="gap-1 text-xs"
            >
              <Calendar className="h-3 w-3" />
              {format(new Date(task.dueDate), 'MMM d')}
              {isOverdue && ' (Overdue)'}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
