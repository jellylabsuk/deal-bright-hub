import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { RFQ, RFQStatus, Priority } from '@/types';
import { STATUS_CONFIG, PRIORITY_CONFIG, getStatusLabel } from '@/data/statusConfig';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  Filter, 
  GripVertical, 
  Calendar, 
  User, 
  MoreHorizontal,
  ExternalLink,
  UserPlus,
  UserMinus,
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function RFQBoard() {
  const { user, isManager } = useAuth();
  const { rfqs, claimRFQ, releaseRFQ, changeRFQStatus, reorderRFQ, users } = useData();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Filter RFQs
  const filteredRfqs = useMemo(() => {
    return rfqs.filter(rfq => {
      const matchesSearch = 
        rfq.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rfq.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rfq.clientName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesOwner = 
        ownerFilter === 'all' ||
        (ownerFilter === 'unassigned' && !rfq.ownerId) ||
        (ownerFilter === 'mine' && rfq.ownerId === user?.id) ||
        rfq.ownerId === ownerFilter;
      
      const matchesPriority = 
        priorityFilter === 'all' || rfq.priority === priorityFilter;

      return matchesSearch && matchesOwner && matchesPriority;
    });
  }, [rfqs, searchQuery, ownerFilter, priorityFilter, user?.id]);

  // Group by status and sort by sortOrder
  const rfqsByStatus = useMemo(() => {
    return STATUS_CONFIG.reduce((acc, status) => {
      acc[status.id] = filteredRfqs
        .filter(r => r.status === status.id)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      return acc;
    }, {} as Record<RFQStatus, RFQ[]>);
  }, [filteredRfqs]);

  const handleClaim = (rfqId: string) => {
    claimRFQ(rfqId);
  };

  const handleRelease = (rfqId: string) => {
    releaseRFQ(rfqId);
  };

  const handleStatusChange = (rfqId: string, newStatus: RFQStatus) => {
    changeRFQStatus(rfqId, newStatus);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const rfqId = active.id as string;
    const overId = over.id as string;
    
    // Find the RFQ being dragged
    const draggedRfq = rfqs.find(r => r.id === rfqId);
    if (!draggedRfq) return;

    // Check if dropped on a status column (column IDs are the status values)
    const validStatuses = STATUS_CONFIG.map(s => s.id);
    
    if (validStatuses.includes(overId as RFQStatus)) {
      // Dropped on an empty column
      const newStatus = overId as RFQStatus;
      if (draggedRfq.status !== newStatus) {
        reorderRFQ(rfqId, newStatus, 0);
      }
    } else {
      // Dropped on another RFQ card - find which column it belongs to
      const overRfq = rfqs.find(r => r.id === overId);
      if (overRfq) {
        const newStatus = overRfq.status;
        const columnRfqs = rfqsByStatus[newStatus];
        const overIndex = columnRfqs.findIndex(r => r.id === overId);
        
        if (draggedRfq.status === newStatus) {
          // Same column reorder
          const oldIndex = columnRfqs.findIndex(r => r.id === rfqId);
          if (oldIndex !== overIndex) {
            reorderRFQ(rfqId, newStatus, overIndex);
          }
        } else {
          // Moving to different column
          reorderRFQ(rfqId, newStatus, overIndex);
        }
      }
    }
  };

  const activeRfq = activeId ? rfqs.find(r => r.id === activeId) : null;

  return (
    <div className="flex flex-col h-full -m-6">
      {/* Filters bar */}
      <div className="flex items-center gap-4 p-4 border-b bg-card">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search RFQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={ownerFilter} onValueChange={setOwnerFilter}>
          <SelectTrigger className="w-40">
            <User className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Owner" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All owners</SelectItem>
            <SelectItem value="mine">My RFQs</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            <SelectMenuSeparator />
            {users.map(u => (
              <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-36">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
              <SelectItem key={key} value={key}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Kanban board with DnD */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <ScrollArea className="flex-1">
          <div className="flex gap-4 p-4 min-w-max">
            {STATUS_CONFIG.map((status) => (
              <DroppableColumn
                key={status.id}
                status={status}
                rfqs={rfqsByStatus[status.id]}
                currentUserId={user?.id}
                isManager={isManager}
                onClaim={handleClaim}
                onRelease={handleRelease}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {/* Drag overlay */}
        <DragOverlay>
          {activeRfq ? (
            <div className="w-72 opacity-90">
              <RFQCardContent
                rfq={activeRfq}
                currentUserId={user?.id}
                isManager={isManager}
                isDragging
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

// Separator component for Select
function SelectMenuSeparator() {
  return <div className="h-px bg-border my-1" />;
}

// Droppable Column component
interface DroppableColumnProps {
  status: typeof STATUS_CONFIG[0];
  rfqs: RFQ[];
  currentUserId?: string;
  isManager: boolean;
  onClaim: (rfqId: string) => void;
  onRelease: (rfqId: string) => void;
  onStatusChange: (rfqId: string, status: RFQStatus) => void;
}

function DroppableColumn({ 
  status, 
  rfqs, 
  currentUserId, 
  isManager, 
  onClaim, 
  onRelease, 
  onStatusChange 
}: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status.id,
  });

  const rfqIds = useMemo(() => rfqs.map(rfq => rfq.id), [rfqs]);

  return (
    <div className="flex flex-col w-72 shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className={cn('w-3 h-3 rounded-full', status.color)} />
          <h3 className="font-medium text-sm">{status.label}</h3>
        </div>
        <Badge variant="secondary" className="text-xs">
          {rfqs.length}
        </Badge>
      </div>

      {/* Cards container with sortable context */}
      <SortableContext items={rfqIds} strategy={verticalListSortingStrategy}>
        <div 
          ref={setNodeRef}
          className={cn(
            'flex-1 space-y-2 min-h-[200px] p-2 rounded-lg transition-colors duration-200',
            isOver && 'bg-primary/10 ring-2 ring-primary/30'
          )}
        >
          {rfqs.map((rfq) => (
            <SortableRFQCard
              key={rfq.id}
              rfq={rfq}
              currentUserId={currentUserId}
              isManager={isManager}
              onClaim={() => onClaim(rfq.id)}
              onRelease={() => onRelease(rfq.id)}
              onStatusChange={(status) => onStatusChange(rfq.id, status)}
            />
          ))}
          
          {rfqs.length === 0 && !isOver && (
            <div className="flex items-center justify-center h-24 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
              No RFQs
            </div>
          )}
          
          {rfqs.length === 0 && isOver && (
            <div className="flex items-center justify-center h-24 border-2 border-dashed border-primary rounded-lg text-primary text-sm bg-primary/5">
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

// Sortable RFQ Card component
interface SortableRFQCardProps {
  rfq: RFQ;
  currentUserId?: string;
  isManager: boolean;
  onClaim: () => void;
  onRelease: () => void;
  onStatusChange: (status: RFQStatus) => void;
}

function SortableRFQCard({ rfq, currentUserId, isManager, onClaim, onRelease, onStatusChange }: SortableRFQCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rfq.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'transition-opacity',
        isDragging && 'opacity-40'
      )}
    >
      <RFQCardContent
        rfq={rfq}
        currentUserId={currentUserId}
        isManager={isManager}
        onClaim={onClaim}
        onRelease={onRelease}
        onStatusChange={onStatusChange}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

// RFQ Card Content component
interface RFQCardContentProps {
  rfq: RFQ;
  currentUserId?: string;
  isManager: boolean;
  onClaim?: () => void;
  onRelease?: () => void;
  onStatusChange?: (status: RFQStatus) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
  isDragging?: boolean;
}

function RFQCardContent({ 
  rfq, 
  currentUserId, 
  isManager, 
  onClaim, 
  onRelease, 
  onStatusChange,
  dragHandleProps,
  isDragging
}: RFQCardContentProps) {
  const isOwner = rfq.ownerId === currentUserId;
  const canClaim = !rfq.ownerId;
  const canRelease = isOwner || isManager;
  const isOverdue = rfq.dueDate && new Date(rfq.dueDate) < new Date() && !['completed', 'lost'].includes(rfq.status);
  
  const priorityConfig = PRIORITY_CONFIG[rfq.priority];

  return (
    <Card className={cn(
      'group cursor-pointer transition-all hover:shadow-md hover:border-primary/30',
      isOverdue && 'border-destructive/50',
      isDragging && 'shadow-lg ring-2 ring-primary'
    )}>
      <CardContent className="p-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            {/* Drag handle */}
            <div 
              {...dragHandleProps}
              className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors"
            >
              <GripVertical className="h-4 w-4" />
            </div>
            
            <Link to={`/rfq/${rfq.id}`} className="flex-1 min-w-0" onClick={(e) => isDragging && e.preventDefault()}>
              <p className="text-xs text-muted-foreground">{rfq.referenceNumber}</p>
              <h4 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                {rfq.title}
              </h4>
            </Link>
          </div>
          
          {onStatusChange && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to={`/rfq/${rfq.id}`}>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open RFQ
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {canClaim && onClaim && (
                  <DropdownMenuItem onClick={onClaim}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Claim RFQ
                  </DropdownMenuItem>
                )}
                {canRelease && rfq.ownerId && onRelease && (
                  <DropdownMenuItem onClick={onRelease}>
                    <UserMinus className="h-4 w-4 mr-2" />
                    Release RFQ
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  Move to...
                </div>
                {STATUS_CONFIG.filter(s => s.id !== rfq.status).slice(0, 5).map((status) => (
                  <DropdownMenuItem 
                    key={status.id}
                    onClick={() => onStatusChange(status.id)}
                  >
                    <div className={cn('w-2 h-2 rounded-full mr-2', status.color)} />
                    {status.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Client */}
        <p className="text-xs text-muted-foreground mb-2 truncate pl-6">
          {rfq.clientName}
        </p>

        {/* Footer row */}
        <div className="flex items-center justify-between gap-2 pl-6">
          <div className="flex items-center gap-2">
            {/* Priority badge */}
            <Badge 
              variant="secondary"
              className={cn(
                'text-xs px-1.5 py-0',
                priorityConfig.color,
                priorityConfig.textColor
              )}
            >
              {priorityConfig.label}
            </Badge>
            
            {/* Due date */}
            {rfq.dueDate && (
              <div className={cn(
                'flex items-center gap-1 text-xs',
                isOverdue ? 'text-destructive' : 'text-muted-foreground'
              )}>
                <Calendar className="h-3 w-3" />
                {format(new Date(rfq.dueDate), 'MMM d')}
              </div>
            )}
          </div>

          {/* Owner avatar */}
          {rfq.ownerName ? (
            <div 
              className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium"
              title={rfq.ownerName}
            >
              {rfq.ownerName.split(' ').map(n => n[0]).join('')}
            </div>
          ) : (
            <Badge variant="outline" className="text-xs">
              Unassigned
            </Badge>
          )}
        </div>

        {/* Value */}
        {rfq.estimatedValue && (
          <div className="mt-2 pt-2 border-t pl-6">
            <p className="text-xs text-muted-foreground">
              Est. value: <span className="font-medium text-foreground">£{rfq.estimatedValue.toLocaleString()}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}