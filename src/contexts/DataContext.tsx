import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { RFQ, Client, Supplier, Task, Note, Activity, EmailIntake, RFQStatus, Priority, SupplierQuote } from '@/types';
import { SEED_RFQS, SEED_CLIENTS, SEED_SUPPLIERS, SEED_TASKS, SEED_NOTES, SEED_ACTIVITIES, SEED_EMAIL_INTAKE, SEED_USERS } from '@/data/seedData';
import { useAuth } from './AuthContext';

interface DataContextType {
  // RFQs
  rfqs: RFQ[];
  getRFQ: (id: string) => RFQ | undefined;
  createRFQ: (rfq: Partial<RFQ>) => RFQ;
  updateRFQ: (id: string, updates: Partial<RFQ>) => void;
  claimRFQ: (id: string) => void;
  releaseRFQ: (id: string) => void;
  changeRFQStatus: (id: string, status: RFQStatus, reason?: string) => void;
  reorderRFQ: (rfqId: string, newStatus: RFQStatus, newIndex: number) => void;
  
  // RFQ Items
  addRFQItem: (rfqId: string, item: Omit<import('@/types').RFQItem, 'id' | 'rfqId'>) => void;
  updateRFQItem: (rfqId: string, itemId: string, updates: Partial<import('@/types').RFQItem>) => void;
  deleteRFQItem: (rfqId: string, itemId: string) => void;
  
  // Clients
  clients: Client[];
  getClient: (id: string) => Client | undefined;
  createClient: (client: Partial<Client>) => Client;
  
  // Suppliers
  suppliers: Supplier[];
  getSupplier: (id: string) => Supplier | undefined;
  createSupplier: (supplier: Partial<Supplier>) => Supplier;
  
  // Tasks
  tasks: Task[];
  getTasksForRFQ: (rfqId: string) => Task[];
  createTask: (task: Partial<Task>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  toggleTaskComplete: (id: string) => void;
  
  // Notes
  notes: Note[];
  getNotesForRFQ: (rfqId: string) => Note[];
  createNote: (note: Partial<Note>) => Note;
  
  // Activities
  activities: Activity[];
  getActivitiesForRFQ: (rfqId: string) => Activity[];
  
  // Supplier Quotes
  supplierQuotes: SupplierQuote[];
  getQuotesForRFQ: (rfqId: string) => SupplierQuote[];
  addSupplierQuote: (quote: SupplierQuote) => void;
  updateSupplierQuote: (quote: SupplierQuote) => void;
  deleteSupplierQuote: (quoteId: string) => void;
  
  // Email Intake
  emailIntake: EmailIntake[];
  convertEmailToRFQ: (emailId: string, rfqData: Partial<RFQ>) => RFQ;
  discardEmail: (emailId: string) => void;
  
  // Users
  users: typeof SEED_USERS;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  
  const [rfqs, setRFQs] = useState<RFQ[]>(SEED_RFQS);
  const [clients, setClients] = useState<Client[]>(SEED_CLIENTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(SEED_SUPPLIERS);
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [notes, setNotes] = useState<Note[]>(SEED_NOTES);
  const [activities, setActivities] = useState<Activity[]>(SEED_ACTIVITIES);
  const [emailIntake, setEmailIntake] = useState<EmailIntake[]>(SEED_EMAIL_INTAKE);

  // RFQ methods
  const getRFQ = useCallback((id: string) => rfqs.find(r => r.id === id), [rfqs]);
  
  const createRFQ = useCallback((rfqData: Partial<RFQ>): RFQ => {
    const newRFQ: RFQ = {
      id: `rfq-${Date.now()}`,
      title: rfqData.title || 'New RFQ',
      referenceNumber: `RFQ-2024-${String(rfqs.length + 1).padStart(4, '0')}`,
      status: 'new',
      priority: rfqData.priority || 'medium',
      clientId: rfqData.clientId || '',
      clientName: rfqData.clientName || '',
      clientEmail: rfqData.clientEmail || '',
      currency: 'GBP',
      items: rfqData.items || [],
      createdAt: new Date(),
      updatedAt: new Date(),
      ...rfqData,
    };
    
    setRFQs(prev => [...prev, newRFQ]);
    
    // Add activity
    const activity: Activity = {
      id: `act-${Date.now()}`,
      rfqId: newRFQ.id,
      type: 'created',
      description: 'RFQ created',
      userId: user?.id || '',
      userName: user?.name || 'System',
      createdAt: new Date(),
    };
    setActivities(prev => [...prev, activity]);
    
    return newRFQ;
  }, [rfqs.length, user]);

  const updateRFQ = useCallback((id: string, updates: Partial<RFQ>) => {
    setRFQs(prev => prev.map(rfq => 
      rfq.id === id ? { ...rfq, ...updates, updatedAt: new Date() } : rfq
    ));
  }, []);

  // RFQ Item methods
  const addRFQItem = useCallback((rfqId: string, item: Omit<import('@/types').RFQItem, 'id' | 'rfqId'>) => {
    const newItem: import('@/types').RFQItem = {
      id: `item-${Date.now()}`,
      rfqId,
      ...item,
    };
    
    setRFQs(prev => prev.map(rfq => 
      rfq.id === rfqId 
        ? { ...rfq, items: [...rfq.items, newItem], updatedAt: new Date() }
        : rfq
    ));
    
    if (user) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId,
        type: 'item_added',
        description: `Item added: ${item.name}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
  }, [user]);

  const updateRFQItem = useCallback((rfqId: string, itemId: string, updates: Partial<import('@/types').RFQItem>) => {
    setRFQs(prev => prev.map(rfq => 
      rfq.id === rfqId 
        ? { 
            ...rfq, 
            items: rfq.items.map(item => 
              item.id === itemId ? { ...item, ...updates } : item
            ),
            updatedAt: new Date() 
          }
        : rfq
    ));
    
    if (user) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId,
        type: 'item_updated',
        description: `Item updated: ${updates.name || 'item'}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
  }, [user]);

  const deleteRFQItem = useCallback((rfqId: string, itemId: string) => {
    const rfq = rfqs.find(r => r.id === rfqId);
    const item = rfq?.items.find(i => i.id === itemId);
    
    setRFQs(prev => prev.map(r => 
      r.id === rfqId 
        ? { ...r, items: r.items.filter(i => i.id !== itemId), updatedAt: new Date() }
        : r
    ));
    
    if (user && item) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId,
        type: 'item_updated',
        description: `Item removed: ${item.name}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
  }, [rfqs, user]);

  const claimRFQ = useCallback((id: string) => {
    if (!user) return;
    
    setRFQs(prev => prev.map(rfq => 
      rfq.id === id ? { 
        ...rfq, 
        ownerId: user.id, 
        ownerName: user.name,
        status: rfq.status === 'new' ? 'claimed' : rfq.status,
        updatedAt: new Date() 
      } : rfq
    ));
    
    const activity: Activity = {
      id: `act-${Date.now()}`,
      rfqId: id,
      type: 'claimed',
      description: `${user.name} claimed this RFQ`,
      userId: user.id,
      userName: user.name,
      createdAt: new Date(),
    };
    setActivities(prev => [...prev, activity]);
  }, [user]);

  const releaseRFQ = useCallback((id: string) => {
    if (!user) return;
    
    setRFQs(prev => prev.map(rfq => 
      rfq.id === id ? { 
        ...rfq, 
        ownerId: undefined, 
        ownerName: undefined,
        updatedAt: new Date() 
      } : rfq
    ));
    
    const activity: Activity = {
      id: `act-${Date.now()}`,
      rfqId: id,
      type: 'released',
      description: `${user.name} released this RFQ`,
      userId: user.id,
      userName: user.name,
      createdAt: new Date(),
    };
    setActivities(prev => [...prev, activity]);
  }, [user]);

  const changeRFQStatus = useCallback((id: string, status: RFQStatus, reason?: string) => {
    if (!user) return;
    
    setRFQs(prev => prev.map(rfq => 
      rfq.id === id ? { 
        ...rfq, 
        status,
        lostReason: status === 'lost' ? reason : rfq.lostReason,
        updatedAt: new Date() 
      } : rfq
    ));
    
    const activity: Activity = {
      id: `act-${Date.now()}`,
      rfqId: id,
      type: 'status_changed',
      description: `Status changed to ${status}${reason ? `: ${reason}` : ''}`,
      userId: user.id,
      userName: user.name,
      metadata: { newStatus: status, reason },
      createdAt: new Date(),
    };
    setActivities(prev => [...prev, activity]);
  }, [user]);

  const reorderRFQ = useCallback((rfqId: string, newStatus: RFQStatus, newIndex: number) => {
    setRFQs(prev => {
      // Get all RFQs in the target status column, sorted by current order
      const targetColumnRfqs = prev
        .filter(r => r.status === newStatus && r.id !== rfqId)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      
      // Insert the moved RFQ at the new index
      const movedRfq = prev.find(r => r.id === rfqId);
      if (!movedRfq) return prev;
      
      targetColumnRfqs.splice(newIndex, 0, { ...movedRfq, status: newStatus });
      
      // Update sort orders for all RFQs in the target column
      const updatedOrders = new Map<string, number>();
      targetColumnRfqs.forEach((rfq, idx) => {
        updatedOrders.set(rfq.id, idx);
      });
      
      return prev.map(rfq => {
        if (updatedOrders.has(rfq.id)) {
          return { 
            ...rfq, 
            status: rfq.id === rfqId ? newStatus : rfq.status,
            sortOrder: updatedOrders.get(rfq.id), 
            updatedAt: new Date() 
          };
        }
        return rfq;
      });
    });
  }, []);
  const getClient = useCallback((id: string) => clients.find(c => c.id === id), [clients]);
  
  const createClient = useCallback((clientData: Partial<Client>): Client => {
    const newClient: Client = {
      id: `client-${Date.now()}`,
      companyName: clientData.companyName || '',
      contactName: clientData.contactName || '',
      email: clientData.email || '',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...clientData,
    };
    setClients(prev => [...prev, newClient]);
    return newClient;
  }, []);

  // Supplier methods
  const getSupplier = useCallback((id: string) => suppliers.find(s => s.id === id), [suppliers]);
  
  const createSupplier = useCallback((supplierData: Partial<Supplier>): Supplier => {
    const newSupplier: Supplier = {
      id: `supplier-${Date.now()}`,
      companyName: supplierData.companyName || '',
      contactName: supplierData.contactName || '',
      email: supplierData.email || '',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...supplierData,
    };
    setSuppliers(prev => [...prev, newSupplier]);
    return newSupplier;
  }, []);

  // Task methods
  const getTasksForRFQ = useCallback((rfqId: string) => 
    tasks.filter(t => t.rfqId === rfqId), [tasks]);
  
  const createTask = useCallback((taskData: Partial<Task>): Task => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      rfqId: taskData.rfqId || '',
      title: taskData.title || '',
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...taskData,
    };
    setTasks(prev => [...prev, newTask]);
    
    if (taskData.rfqId && user) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId: taskData.rfqId,
        type: 'task_added',
        description: `Task added: ${newTask.title}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
    
    return newTask;
  }, [user]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates, updatedAt: new Date() } : task
    ));
  }, []);

  const toggleTaskComplete = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed, updatedAt: new Date() } : t
    ));
    
    if (user && !task.completed) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId: task.rfqId,
        type: 'task_completed',
        description: `Task completed: ${task.title}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
  }, [tasks, user]);

  // Note methods
  const getNotesForRFQ = useCallback((rfqId: string) => 
    notes.filter(n => n.rfqId === rfqId), [notes]);
  
  const createNote = useCallback((noteData: Partial<Note>): Note => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      rfqId: noteData.rfqId || '',
      content: noteData.content || '',
      isInternal: noteData.isInternal ?? true,
      authorId: user?.id || '',
      authorName: user?.name || 'Unknown',
      createdAt: new Date(),
      ...noteData,
    };
    setNotes(prev => [...prev, newNote]);
    
    if (noteData.rfqId && user) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId: noteData.rfqId,
        type: 'note_added',
        description: `Note added${newNote.isInternal ? ' (internal)' : ''}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
    
    return newNote;
  }, [user]);

  // Activity methods
  const getActivitiesForRFQ = useCallback((rfqId: string) => 
    activities.filter(a => a.rfqId === rfqId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ), [activities]);

  // Supplier Quote methods
  const [supplierQuotes, setSupplierQuotes] = useState<SupplierQuote[]>([]);
  
  const getQuotesForRFQ = useCallback((rfqId: string) => 
    supplierQuotes.filter(q => q.rfqId === rfqId), [supplierQuotes]);

  const addSupplierQuote = useCallback((quote: SupplierQuote) => {
    setSupplierQuotes(prev => [...prev, quote]);
    
    if (user) {
      const activity: Activity = {
        id: `act-${Date.now()}`,
        rfqId: quote.rfqId,
        type: 'supplier_quote_added',
        description: `Supplier quote added from ${quote.supplierName}`,
        userId: user.id,
        userName: user.name,
        createdAt: new Date(),
      };
      setActivities(prev => [...prev, activity]);
    }
  }, [user]);

  const updateSupplierQuote = useCallback((quote: SupplierQuote) => {
    setSupplierQuotes(prev => prev.map(q => 
      q.id === quote.id ? quote : q
    ));
  }, []);

  const deleteSupplierQuote = useCallback((quoteId: string) => {
    setSupplierQuotes(prev => prev.filter(q => q.id !== quoteId));
  }, []);

  // Email intake methods
  const convertEmailToRFQ = useCallback((emailId: string, rfqData: Partial<RFQ>): RFQ => {
    const email = emailIntake.find(e => e.id === emailId);
    if (!email) throw new Error('Email not found');
    
    const newRFQ = createRFQ({
      ...rfqData,
      sourceEmail: {
        from: email.from,
        subject: email.subject,
        body: email.body,
        receivedAt: email.receivedAt,
      },
    });
    
    setEmailIntake(prev => prev.map(e => 
      e.id === emailId ? { ...e, status: 'converted', convertedToRfqId: newRFQ.id } : e
    ));
    
    return newRFQ;
  }, [emailIntake, createRFQ]);

  const discardEmail = useCallback((emailId: string) => {
    setEmailIntake(prev => prev.map(e => 
      e.id === emailId ? { ...e, status: 'discarded' } : e
    ));
  }, []);

  const value: DataContextType = {
    rfqs,
    getRFQ,
    createRFQ,
    updateRFQ,
    claimRFQ,
    releaseRFQ,
    changeRFQStatus,
    reorderRFQ,
    addRFQItem,
    updateRFQItem,
    deleteRFQItem,
    clients,
    getClient,
    createClient,
    suppliers,
    getSupplier,
    createSupplier,
    tasks,
    getTasksForRFQ,
    createTask,
    updateTask,
    toggleTaskComplete,
    notes,
    getNotesForRFQ,
    createNote,
    activities,
    getActivitiesForRFQ,
    supplierQuotes,
    getQuotesForRFQ,
    addSupplierQuote,
    updateSupplierQuote,
    deleteSupplierQuote,
    emailIntake,
    convertEmailToRFQ,
    discardEmail,
    users: SEED_USERS,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
