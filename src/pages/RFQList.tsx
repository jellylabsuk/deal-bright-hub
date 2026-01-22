import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { RFQ, RFQStatus, Priority } from '@/types';
import { STATUS_CONFIG, PRIORITY_CONFIG, getStatusLabel, getStatusColor } from '@/data/statusConfig';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  ArrowUpDown, 
  ChevronDown,
  ExternalLink,
  UserPlus,
  MoreHorizontal,
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

type SortField = 'referenceNumber' | 'title' | 'clientName' | 'status' | 'priority' | 'dueDate' | 'estimatedValue';
type SortOrder = 'asc' | 'desc';

export default function RFQList() {
  const { user, isManager } = useAuth();
  const { rfqs, claimRFQ, changeRFQStatus, users } = useData();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt' as SortField);
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Filter and sort RFQs
  const filteredRfqs = useMemo(() => {
    let result = rfqs.filter(rfq => {
      const matchesSearch = 
        rfq.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rfq.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rfq.clientName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = 
        statusFilter === 'all' || rfq.status === statusFilter;
      
      const matchesOwner = 
        ownerFilter === 'all' ||
        (ownerFilter === 'unassigned' && !rfq.ownerId) ||
        (ownerFilter === 'mine' && rfq.ownerId === user?.id) ||
        rfq.ownerId === ownerFilter;

      return matchesSearch && matchesStatus && matchesOwner;
    });

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'referenceNumber':
          comparison = a.referenceNumber.localeCompare(b.referenceNumber);
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'clientName':
          comparison = a.clientName.localeCompare(b.clientName);
          break;
        case 'status':
          const statusOrder = STATUS_CONFIG.reduce((acc, s, i) => ({ ...acc, [s.id]: i }), {} as Record<string, number>);
          comparison = (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
          break;
        case 'priority':
          const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'dueDate':
          const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          comparison = dateA - dateB;
          break;
        case 'estimatedValue':
          comparison = (a.estimatedValue || 0) - (b.estimatedValue || 0);
          break;
        default:
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [rfqs, searchQuery, statusFilter, ownerFilter, sortField, sortOrder, user?.id]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const toggleRowSelection = (id: string) => {
    const newSelection = new Set(selectedRows);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedRows(newSelection);
  };

  const toggleAllSelection = () => {
    if (selectedRows.size === filteredRfqs.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredRfqs.map(r => r.id)));
    }
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 hover:text-foreground"
    >
      {children}
      <ArrowUpDown className={cn(
        'h-3 w-3',
        sortField === field && 'text-primary'
      )} />
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search RFQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_CONFIG.map((status) => (
              <SelectItem key={status.id} value={status.id}>
                <div className="flex items-center gap-2">
                  <div className={cn('w-2 h-2 rounded-full', status.color)} />
                  {status.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={ownerFilter} onValueChange={setOwnerFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All owners" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All owners</SelectItem>
            <SelectItem value="mine">My RFQs</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {users.map(u => (
              <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedRows.size > 0 && isManager && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-muted-foreground">
              {selectedRows.size} selected
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Bulk actions
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  Change status to...
                </div>
                {STATUS_CONFIG.slice(0, 6).map((status) => (
                  <DropdownMenuItem 
                    key={status.id}
                    onClick={() => {
                      selectedRows.forEach(id => changeRFQStatus(id, status.id));
                      setSelectedRows(new Set());
                    }}
                  >
                    <div className={cn('w-2 h-2 rounded-full mr-2', status.color)} />
                    {status.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredRfqs.length} of {rfqs.length} RFQs
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {isManager && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedRows.size === filteredRfqs.length && filteredRfqs.length > 0}
                    onCheckedChange={toggleAllSelection}
                  />
                </TableHead>
              )}
              <TableHead>
                <SortableHeader field="referenceNumber">Ref</SortableHeader>
              </TableHead>
              <TableHead className="min-w-[200px]">
                <SortableHeader field="title">Title</SortableHeader>
              </TableHead>
              <TableHead>
                <SortableHeader field="clientName">Client</SortableHeader>
              </TableHead>
              <TableHead>
                <SortableHeader field="status">Status</SortableHeader>
              </TableHead>
              <TableHead>
                <SortableHeader field="priority">Priority</SortableHeader>
              </TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>
                <SortableHeader field="dueDate">Due Date</SortableHeader>
              </TableHead>
              <TableHead className="text-right">
                <SortableHeader field="estimatedValue">Value</SortableHeader>
              </TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRfqs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isManager ? 10 : 9} className="text-center py-8 text-muted-foreground">
                  No RFQs found
                </TableCell>
              </TableRow>
            ) : (
              filteredRfqs.map((rfq) => {
                const statusConfig = STATUS_CONFIG.find(s => s.id === rfq.status);
                const priorityConfig = PRIORITY_CONFIG[rfq.priority];
                const isOverdue = rfq.dueDate && new Date(rfq.dueDate) < new Date() && !['completed', 'lost'].includes(rfq.status);

                return (
                  <TableRow 
                    key={rfq.id}
                    className={cn(selectedRows.has(rfq.id) && 'bg-muted/50')}
                  >
                    {isManager && (
                      <TableCell>
                        <Checkbox
                          checked={selectedRows.has(rfq.id)}
                          onCheckedChange={() => toggleRowSelection(rfq.id)}
                        />
                      </TableCell>
                    )}
                    <TableCell className="font-mono text-xs">
                      {rfq.referenceNumber}
                    </TableCell>
                    <TableCell>
                      <Link 
                        to={`/rfq/${rfq.id}`}
                        className="font-medium hover:text-primary transition-colors"
                      >
                        {rfq.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {rfq.clientName}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="secondary"
                        className={cn('text-xs text-white', statusConfig?.color)}
                      >
                        {statusConfig?.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={cn(
                          'text-xs',
                          priorityConfig.color,
                          priorityConfig.textColor
                        )}
                      >
                        {priorityConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {rfq.ownerName ? (
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                            {rfq.ownerName.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="text-sm">{rfq.ownerName.split(' ')[0]}</span>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => claimRFQ(rfq.id)}
                          className="text-xs"
                        >
                          <UserPlus className="h-3 w-3 mr-1" />
                          Claim
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className={cn(isOverdue && 'text-destructive font-medium')}>
                      {rfq.dueDate ? format(new Date(rfq.dueDate), 'MMM d, yyyy') : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {rfq.estimatedValue 
                        ? `£${rfq.estimatedValue.toLocaleString()}` 
                        : '-'
                      }
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/rfq/${rfq.id}`}>
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View details
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
