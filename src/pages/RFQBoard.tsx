import React, { useState } from 'react';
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

export default function RFQBoard() {
  const { user, isManager } = useAuth();
  const { rfqs, claimRFQ, releaseRFQ, changeRFQStatus, users } = useData();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Filter RFQs
  const filteredRfqs = rfqs.filter(rfq => {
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

  // Group by status
  const rfqsByStatus = STATUS_CONFIG.reduce((acc, status) => {
    acc[status.id] = filteredRfqs.filter(r => r.status === status.id);
    return acc;
  }, {} as Record<RFQStatus, RFQ[]>);

  const handleClaim = (rfqId: string) => {
    claimRFQ(rfqId);
  };

  const handleRelease = (rfqId: string) => {
    releaseRFQ(rfqId);
  };

  const handleStatusChange = (rfqId: string, newStatus: RFQStatus) => {
    changeRFQStatus(rfqId, newStatus);
  };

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

      {/* Kanban board */}
      <ScrollArea className="flex-1">
        <div className="flex gap-4 p-4 min-w-max">
          {STATUS_CONFIG.map((status) => (
            <div 
              key={status.id}
              className="flex flex-col w-72 shrink-0"
            >
              {/* Column header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <div className={cn('w-3 h-3 rounded-full', status.color)} />
                  <h3 className="font-medium text-sm">{status.label}</h3>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {rfqsByStatus[status.id].length}
                </Badge>
              </div>

              {/* Cards container */}
              <div className="flex-1 space-y-2 min-h-[200px]">
                {rfqsByStatus[status.id].map((rfq) => (
                  <RFQCard
                    key={rfq.id}
                    rfq={rfq}
                    currentUserId={user?.id}
                    isManager={isManager}
                    onClaim={() => handleClaim(rfq.id)}
                    onRelease={() => handleRelease(rfq.id)}
                    onStatusChange={(status) => handleStatusChange(rfq.id, status)}
                  />
                ))}
                
                {rfqsByStatus[status.id].length === 0 && (
                  <div className="flex items-center justify-center h-24 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                    No RFQs
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

// Separator component for Select
function SelectMenuSeparator() {
  return <div className="h-px bg-border my-1" />;
}

// RFQ Card component
interface RFQCardProps {
  rfq: RFQ;
  currentUserId?: string;
  isManager: boolean;
  onClaim: () => void;
  onRelease: () => void;
  onStatusChange: (status: RFQStatus) => void;
}

function RFQCard({ rfq, currentUserId, isManager, onClaim, onRelease, onStatusChange }: RFQCardProps) {
  const isOwner = rfq.ownerId === currentUserId;
  const canClaim = !rfq.ownerId;
  const canRelease = isOwner || isManager;
  const isOverdue = rfq.dueDate && new Date(rfq.dueDate) < new Date() && !['completed', 'lost'].includes(rfq.status);
  
  const priorityConfig = PRIORITY_CONFIG[rfq.priority];

  return (
    <Card className={cn(
      'group cursor-pointer transition-all hover:shadow-md hover:border-primary/30',
      isOverdue && 'border-destructive/50'
    )}>
      <CardContent className="p-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <Link to={`/rfq/${rfq.id}`} className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">{rfq.referenceNumber}</p>
            <h4 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
              {rfq.title}
            </h4>
          </Link>
          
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
              {canClaim && (
                <DropdownMenuItem onClick={onClaim}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Claim RFQ
                </DropdownMenuItem>
              )}
              {canRelease && rfq.ownerId && (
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
        </div>

        {/* Client */}
        <p className="text-xs text-muted-foreground mb-2 truncate">
          {rfq.clientName}
        </p>

        {/* Footer row */}
        <div className="flex items-center justify-between gap-2">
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
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-muted-foreground">
              Est. value: <span className="font-medium text-foreground">£{rfq.estimatedValue.toLocaleString()}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
