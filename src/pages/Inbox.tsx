import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Mail, Plus, Trash2, ArrowRight, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { Priority } from '@/types';
import { PRIORITY_CONFIG } from '@/data/statusConfig';

export default function Inbox() {
  const { emailIntake, clients, convertEmailToRFQ, discardEmail, createClient } = useData();
  const navigate = useNavigate();
  
  const pendingEmails = emailIntake.filter(e => e.status === 'pending');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(
    pendingEmails[0]?.id || null
  );
  const [convertDialogOpen, setConvertDialogOpen] = useState(false);
  
  // Form state for converting to RFQ
  const [formData, setFormData] = useState({
    title: '',
    clientId: '',
    newClientName: '',
    newClientEmail: '',
    priority: 'medium' as Priority,
    dueDate: '',
  });

  const selectedEmailData = emailIntake.find(e => e.id === selectedEmail);

  const handleConvertToRFQ = () => {
    if (!selectedEmailData) return;

    let clientId = formData.clientId;
    let clientName = '';
    let clientEmail = '';

    // Create new client if needed
    if (formData.clientId === 'new' && formData.newClientName) {
      const newClient = createClient({
        companyName: formData.newClientName,
        contactName: formData.newClientName,
        email: formData.newClientEmail || selectedEmailData.from,
      });
      clientId = newClient.id;
      clientName = newClient.companyName;
      clientEmail = newClient.email;
    } else {
      const existingClient = clients.find(c => c.id === formData.clientId);
      if (existingClient) {
        clientName = existingClient.companyName;
        clientEmail = existingClient.email;
      }
    }

    const newRFQ = convertEmailToRFQ(selectedEmail!, {
      title: formData.title || selectedEmailData.subject,
      clientId,
      clientName,
      clientEmail,
      priority: formData.priority,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
    });

    setConvertDialogOpen(false);
    navigate(`/rfq/${newRFQ.id}`);
  };

  const handleDiscardEmail = (emailId: string) => {
    discardEmail(emailId);
    if (selectedEmail === emailId) {
      const remaining = pendingEmails.filter(e => e.id !== emailId);
      setSelectedEmail(remaining[0]?.id || null);
    }
  };

  const openConvertDialog = () => {
    if (!selectedEmailData) return;
    setFormData({
      title: selectedEmailData.subject,
      clientId: '',
      newClientName: '',
      newClientEmail: selectedEmailData.from,
      priority: 'medium',
      dueDate: '',
    });
    setConvertDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Email Inbox</h2>
          <p className="text-muted-foreground">
            Convert incoming emails to RFQs
          </p>
        </div>
        <Badge variant="secondary" className="text-base px-4 py-1">
          {pendingEmails.length} pending
        </Badge>
      </div>

      {pendingEmails.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Mail className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No pending emails</h3>
            <p className="text-muted-foreground text-center mt-1">
              New RFQ requests will appear here for processing
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Email list */}
          <div className="lg:col-span-1 space-y-3">
            {pendingEmails.map((email) => (
              <Card
                key={email.id}
                className={`cursor-pointer transition-colors ${
                  selectedEmail === email.id
                    ? 'border-primary ring-1 ring-primary'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => setSelectedEmail(email.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{email.subject}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {email.from}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {format(new Date(email.receivedAt), 'MMM d')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Email detail */}
          <div className="lg:col-span-2">
            {selectedEmailData ? (
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-xl">{selectedEmailData.subject}</CardTitle>
                      <CardDescription className="mt-1">
                        From: {selectedEmailData.from}
                      </CardDescription>
                      <CardDescription>
                        Received: {format(new Date(selectedEmailData.receivedAt), 'PPpp')}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4 mr-1" />
                            Discard
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Discard this email?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will mark the email as discarded. It won't be deleted but won't appear in the pending list.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDiscardEmail(selectedEmailData.id)}>
                              Discard
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <Dialog open={convertDialogOpen} onOpenChange={setConvertDialogOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" onClick={openConvertDialog}>
                            <Plus className="h-4 w-4 mr-1" />
                            Convert to RFQ
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Create RFQ from Email</DialogTitle>
                            <DialogDescription>
                              Fill in the details to create a new RFQ
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="title">RFQ Title</Label>
                              <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Enter RFQ title"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="client">Client</Label>
                              <Select
                                value={formData.clientId}
                                onValueChange={(value) => setFormData(prev => ({ ...prev, clientId: value }))}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a client" />
                                </SelectTrigger>
                                <SelectContent>
                                  {clients.map((client) => (
                                    <SelectItem key={client.id} value={client.id}>
                                      {client.companyName}
                                    </SelectItem>
                                  ))}
                                  <SelectItem value="new">+ Add new client</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {formData.clientId === 'new' && (
                              <>
                                <div className="space-y-2">
                                  <Label htmlFor="newClientName">New Client Name</Label>
                                  <Input
                                    id="newClientName"
                                    value={formData.newClientName}
                                    onChange={(e) => setFormData(prev => ({ ...prev, newClientName: e.target.value }))}
                                    placeholder="Company name"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="newClientEmail">Client Email</Label>
                                  <Input
                                    id="newClientEmail"
                                    type="email"
                                    value={formData.newClientEmail}
                                    onChange={(e) => setFormData(prev => ({ ...prev, newClientEmail: e.target.value }))}
                                  />
                                </div>
                              </>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="priority">Priority</Label>
                                <Select
                                  value={formData.priority}
                                  onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value as Priority }))}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                                      <SelectItem key={key} value={key}>
                                        {config.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="dueDate">Due Date</Label>
                                <Input
                                  id="dueDate"
                                  type="date"
                                  value={formData.dueDate}
                                  onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                                />
                              </div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setConvertDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button onClick={handleConvertToRFQ}>
                              Create RFQ
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-muted/50 p-4">
                    <pre className="whitespace-pre-wrap font-sans text-sm">
                      {selectedEmailData.body}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <p className="text-muted-foreground">Select an email to view</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
