import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/data/statusConfig';
import { ArrowLeft, Calendar, User, Building2, Mail, MapPin, Clock, FileText, UserPlus, UserMinus } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { RFQStatus } from '@/types';
import SupplierQuotesPanel from '@/components/rfq/SupplierQuotesPanel';
import TaskList from '@/components/rfq/TaskList';
import NotesList from '@/components/rfq/NotesList';

export default function RFQDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isManager } = useAuth();
  const { 
    getRFQ, 
    claimRFQ, 
    releaseRFQ, 
    changeRFQStatus, 
    getTasksForRFQ, 
    getNotesForRFQ, 
    getActivitiesForRFQ,
    getQuotesForRFQ,
    addSupplierQuote,
    updateSupplierQuote,
    deleteSupplierQuote
  } = useData();

  const rfq = getRFQ(id || '');

  React.useEffect(() => {
    if (!rfq) {
      navigate('/rfq-board', { replace: true });
    }
  }, [rfq, navigate]);

  if (!rfq) {
    return null;
  }

  const isOwner = rfq.ownerId === user?.id;
  const canEdit = isOwner || isManager;
  const statusConfig = STATUS_CONFIG.find(s => s.id === rfq.status);
  const priorityConfig = PRIORITY_CONFIG[rfq.priority];
  const isOverdue = rfq.dueDate && new Date(rfq.dueDate) < new Date() && !['completed', 'lost'].includes(rfq.status);
  
  const tasks = getTasksForRFQ(rfq.id);
  const notes = getNotesForRFQ(rfq.id);
  const activities = getActivitiesForRFQ(rfq.id);
  const supplierQuotes = getQuotesForRFQ(rfq.id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/rfq-board"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <p className="text-sm text-muted-foreground">{rfq.referenceNumber}</p>
            <h1 className="text-2xl font-bold">{rfq.title}</h1>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={cn('text-white', statusConfig?.color)}>{statusConfig?.label}</Badge>
              <Badge variant="outline" className={cn(priorityConfig.color, priorityConfig.textColor)}>{priorityConfig.label}</Badge>
              {isOverdue && <Badge variant="destructive">Overdue</Badge>}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {!rfq.ownerId && (
            <Button onClick={() => claimRFQ(rfq.id)}><UserPlus className="h-4 w-4 mr-2" />Claim</Button>
          )}
          {rfq.ownerId && (isOwner || isManager) && (
            <Button variant="outline" onClick={() => releaseRFQ(rfq.id)}><UserMinus className="h-4 w-4 mr-2" />Release</Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left - Summary */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Status</CardTitle></CardHeader>
            <CardContent>
              <Select value={rfq.status} onValueChange={(v) => changeRFQStatus(rfq.id, v as RFQStatus)} disabled={!canEdit}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_CONFIG.map(s => (
                    <SelectItem key={s.id} value={s.id}>
                      <div className="flex items-center gap-2">
                        <div className={cn('w-2 h-2 rounded-full', s.color)} />{s.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Owner:</span>
                <span className="font-medium">{rfq.ownerName || 'Unassigned'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Due:</span>
                <span className={cn('font-medium', isOverdue && 'text-destructive')}>
                  {rfq.dueDate ? format(new Date(rfq.dueDate), 'MMM d, yyyy') : 'Not set'}
                </span>
              </div>
              {rfq.estimatedValue && (
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Value:</span>
                  <span className="font-medium">£{rfq.estimatedValue.toLocaleString()}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Client</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{rfq.clientName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${rfq.clientEmail}`} className="text-primary hover:underline">{rfq.clientEmail}</a>
              </div>
              {rfq.deliveryAddress && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span className="text-muted-foreground">{rfq.deliveryAddress}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Center - Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="items">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="items">Items ({rfq.items.length})</TabsTrigger>
              <TabsTrigger value="quotes">Quotes ({supplierQuotes.length})</TabsTrigger>
              <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
              <TabsTrigger value="notes">Notes ({notes.length})</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>

            <TabsContent value="items" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {rfq.items.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No items added yet</p>
                  ) : (
                    <div className="space-y-3">
                      {rfq.items.map((item) => (
                        <div key={item.id} className="p-3 rounded-lg border">
                          <div className="flex justify-between">
                            <h4 className="font-medium">{item.name}</h4>
                            <span className="text-sm">{item.quantity} {item.unit}</span>
                          </div>
                          {item.description && <p className="text-sm text-muted-foreground mt-1">{item.description}</p>}
                          {item.targetPrice && <p className="text-sm mt-1">Target: £{item.targetPrice}/{item.unit}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="quotes" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <SupplierQuotesPanel
                    rfqId={rfq.id}
                    rfqItems={rfq.items}
                    quotes={supplierQuotes}
                    onAddQuote={addSupplierQuote}
                    onUpdateQuote={updateSupplierQuote}
                    onDeleteQuote={deleteSupplierQuote}
                    canEdit={canEdit}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tasks" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <TaskList
                    rfqId={rfq.id}
                    tasks={tasks}
                    canEdit={canEdit}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <NotesList
                    rfqId={rfq.id}
                    notes={notes}
                    canEdit={canEdit}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {activities.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No activity yet</p>
                  ) : (
                    <div className="space-y-3">
                      {activities.map(act => (
                        <div key={act.id} className="flex gap-3 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <div>
                            <p>{act.description}</p>
                            <p className="text-xs text-muted-foreground">{act.userName} • {format(new Date(act.createdAt), 'MMM d, HH:mm')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
