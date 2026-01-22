import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bell, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/inbox': 'Inbox',
  '/rfq-board': 'RFQ Board',
  '/rfq-list': 'RFQ List',
  '/clients': 'Clients',
  '/suppliers': 'Suppliers',
  '/settings': 'Settings',
  '/help': 'Help & Support',
};

export default function Header() {
  const location = useLocation();
  const { rfqs, tasks } = useData();

  // Calculate notifications
  const overdueTasks = tasks.filter(t => 
    !t.completed && t.dueDate && new Date(t.dueDate) < new Date()
  ).length;
  
  const unassignedRfqs = rfqs.filter(r => !r.ownerId && r.status === 'new').length;
  const totalNotifications = overdueTasks + unassignedRfqs;

  const pageTitle = pageTitles[location.pathname] || 'Sheffield Trading';

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-foreground">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search RFQs..."
            className="w-64 pl-9 bg-background"
          />
        </div>

        {/* Create RFQ button */}
        <Button asChild size="sm" className="gap-2">
          <Link to="/inbox">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New RFQ</span>
          </Link>
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {totalNotifications > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -right-1 -top-1 h-5 min-w-[20px] px-1 text-xs"
                >
                  {totalNotifications}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {totalNotifications === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No new notifications
              </div>
            ) : (
              <>
                {overdueTasks > 0 && (
                  <DropdownMenuItem asChild>
                    <Link to="/rfq-list" className="flex items-center gap-3 cursor-pointer">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10">
                        <span className="text-sm text-destructive">!</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{overdueTasks} overdue task(s)</p>
                        <p className="text-xs text-muted-foreground">Review and update</p>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                )}
                {unassignedRfqs > 0 && (
                  <DropdownMenuItem asChild>
                    <Link to="/rfq-board" className="flex items-center gap-3 cursor-pointer">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10">
                        <span className="text-sm text-accent">+</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{unassignedRfqs} unassigned RFQ(s)</p>
                        <p className="text-xs text-muted-foreground">Claim to get started</p>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                )}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
