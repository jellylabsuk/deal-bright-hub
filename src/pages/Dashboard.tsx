import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Inbox, 
  Kanban, 
  AlertTriangle, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { STATUS_CONFIG, getStatusLabel } from '@/data/statusConfig';
import { RFQStatus } from '@/types';

export default function Dashboard() {
  const { user, isManager } = useAuth();
  const { rfqs, tasks, emailIntake } = useData();

  // Calculate stats
  const myRfqs = rfqs.filter(r => r.ownerId === user?.id);
  const unassignedRfqs = rfqs.filter(r => !r.ownerId && r.status === 'new');
  const pendingEmails = emailIntake.filter(e => e.status === 'pending');
  
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const overdueRfqs = rfqs.filter(r => 
    r.dueDate && 
    new Date(r.dueDate) < now && 
    !['completed', 'lost'].includes(r.status)
  );
  
  const dueTomorrow = rfqs.filter(r => 
    r.dueDate && 
    new Date(r.dueDate).toDateString() === tomorrow.toDateString() &&
    !['completed', 'lost'].includes(r.status)
  );

  const myTasks = tasks.filter(t => t.assigneeId === user?.id && !t.completed);
  const overdueTasks = myTasks.filter(t => t.dueDate && new Date(t.dueDate) < now);

  // Calculate RFQs by status
  const rfqsByStatus = STATUS_CONFIG.reduce((acc, status) => {
    acc[status.id] = rfqs.filter(r => r.status === status.id).length;
    return acc;
  }, {} as Record<RFQStatus, number>);

  // Recent activity (last 5 completed RFQs)
  const recentCompleted = rfqs
    .filter(r => r.status === 'completed')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  // Total value in pipeline
  const pipelineValue = rfqs
    .filter(r => !['completed', 'lost'].includes(r.status))
    .reduce((sum, r) => sum + (r.estimatedValue || 0), 0);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}
          </h2>
          <p className="text-muted-foreground">
            Here's what's happening with your RFQs today
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link to="/rfq-board">
              <Kanban className="mr-2 h-4 w-4" />
              View Board
            </Link>
          </Button>
          <Button asChild>
            <Link to="/inbox">
              <Inbox className="mr-2 h-4 w-4" />
              Check Inbox
              {pendingEmails.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingEmails.length}
                </Badge>
              )}
            </Link>
          </Button>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">My Active RFQs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myRfqs.filter(r => !['completed', 'lost'].includes(r.status)).length}</div>
            <p className="text-xs text-muted-foreground">
              {myTasks.length} open task{myTasks.length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Unassigned</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unassignedRfqs.length}</div>
            <p className="text-xs text-muted-foreground">
              Ready to claim
            </p>
          </CardContent>
        </Card>

        <Card className={overdueRfqs.length > 0 ? 'border-destructive/50' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${overdueRfqs.length > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overdueRfqs.length > 0 ? 'text-destructive' : ''}`}>
              {overdueRfqs.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {dueTomorrow.length} due tomorrow
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              £{pipelineValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {rfqs.filter(r => !['completed', 'lost'].includes(r.status)).length} active RFQs
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status overview */}
        <Card>
          <CardHeader>
            <CardTitle>Pipeline Overview</CardTitle>
            <CardDescription>RFQs by status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {STATUS_CONFIG.slice(0, 8).map((status) => {
                const count = rfqsByStatus[status.id];
                const percentage = rfqs.length > 0 ? (count / rfqs.length) * 100 : 0;
                
                return (
                  <div key={status.id} className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-full ${status.color}`} />
                    <span className="flex-1 text-sm truncate">{status.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${status.color}`} 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-6 text-right">{count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <Button asChild variant="ghost" className="w-full mt-4">
              <Link to="/rfq-board">
                View full board
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Quick actions / Recent */}
        <div className="space-y-6">
          {/* Overdue tasks */}
          {overdueTasks.length > 0 && (
            <Card className="border-destructive/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  Overdue Tasks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {overdueTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-2 rounded-lg bg-destructive/5">
                    <span className="text-sm truncate flex-1">{task.title}</span>
                    <Badge variant="destructive" className="ml-2">
                      Overdue
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recent completions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-status-completed" />
                Recently Completed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentCompleted.length === 0 ? (
                <p className="text-sm text-muted-foreground">No completed RFQs yet</p>
              ) : (
                recentCompleted.map((rfq) => (
                  <Link 
                    key={rfq.id} 
                    to={`/rfq/${rfq.id}`}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{rfq.title}</p>
                      <p className="text-xs text-muted-foreground">{rfq.clientName}</p>
                    </div>
                    {rfq.finalValue && (
                      <Badge variant="outline" className="ml-2">
                        £{rfq.finalValue.toLocaleString()}
                      </Badge>
                    )}
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          {/* Pending inbox */}
          {pendingEmails.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Inbox className="h-4 w-4" />
                  Pending Emails
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {pendingEmails.slice(0, 2).map((email) => (
                  <div key={email.id} className="p-2 rounded-lg bg-muted/50">
                    <p className="text-sm font-medium truncate">{email.subject}</p>
                    <p className="text-xs text-muted-foreground">{email.from}</p>
                  </div>
                ))}
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link to="/inbox">
                    Process {pendingEmails.length} email{pendingEmails.length !== 1 ? 's' : ''}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
