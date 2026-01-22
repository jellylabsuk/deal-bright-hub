import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useData } from '@/contexts/DataContext';
import { RFQItem, SupplierQuote, SupplierQuoteItem } from '@/types';

interface SupplierQuoteDialogProps {
  rfqId: string;
  rfqItems: RFQItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (quote: SupplierQuote) => void;
  existingQuote?: SupplierQuote;
}

export default function SupplierQuoteDialog({ 
  rfqId, 
  rfqItems, 
  open, 
  onOpenChange, 
  onSave,
  existingQuote 
}: SupplierQuoteDialogProps) {
  const { suppliers } = useData();
  
  const [supplierId, setSupplierId] = useState(existingQuote?.supplierId || '');
  const [leadTime, setLeadTime] = useState(existingQuote?.leadTime || '');
  const [incoterms, setIncoterms] = useState(existingQuote?.incoterms || '');
  const [validUntil, setValidUntil] = useState<Date | undefined>(
    existingQuote?.validUntil ? new Date(existingQuote.validUntil) : undefined
  );
  const [notes, setNotes] = useState(existingQuote?.notes || '');
  const [quoteItems, setQuoteItems] = useState<SupplierQuoteItem[]>(
    existingQuote?.items || []
  );

  const selectedSupplier = suppliers.find(s => s.id === supplierId);

  const addItemToQuote = (itemId: string) => {
    const rfqItem = rfqItems.find(i => i.id === itemId);
    if (!rfqItem || quoteItems.some(qi => qi.itemId === itemId)) return;

    setQuoteItems([...quoteItems, {
      itemId,
      itemName: rfqItem.name,
      unitPrice: 0,
    }]);
  };

  const updateQuoteItem = (itemId: string, field: keyof SupplierQuoteItem, value: string | number) => {
    setQuoteItems(quoteItems.map(qi =>
      qi.itemId === itemId ? { ...qi, [field]: value } : qi
    ));
  };

  const removeQuoteItem = (itemId: string) => {
    setQuoteItems(quoteItems.filter(qi => qi.itemId !== itemId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || quoteItems.length === 0) return;

    const quote: SupplierQuote = {
      id: existingQuote?.id || `sq-${Date.now()}`,
      rfqId,
      supplierId,
      supplierName: selectedSupplier?.companyName || '',
      items: quoteItems,
      currency: 'GBP',
      leadTime: leadTime || undefined,
      incoterms: incoterms || undefined,
      validUntil,
      notes: notes || undefined,
      createdAt: existingQuote?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    onSave(quote);
    onOpenChange(false);
  };

  const availableItems = rfqItems.filter(item => 
    !quoteItems.some(qi => qi.itemId === item.id)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingQuote ? 'Edit' : 'Add'} Supplier Quote</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Supplier *</Label>
            <Select value={supplierId} onValueChange={setSupplierId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map(supplier => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="leadTime">Lead Time</Label>
              <Input
                id="leadTime"
                value={leadTime}
                onChange={(e) => setLeadTime(e.target.value)}
                placeholder="e.g., 2-3 weeks"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="incoterms">Incoterms</Label>
              <Select value={incoterms} onValueChange={setIncoterms}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXW">EXW</SelectItem>
                  <SelectItem value="FOB">FOB</SelectItem>
                  <SelectItem value="CIF">CIF</SelectItem>
                  <SelectItem value="DDP">DDP</SelectItem>
                  <SelectItem value="DAP">DAP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Valid Until</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full justify-start text-left font-normal', !validUntil && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {validUntil ? format(validUntil, 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={validUntil} onSelect={setValidUntil} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          {/* Quote Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Line Items *</Label>
              {availableItems.length > 0 && (
                <Select onValueChange={addItemToQuote}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Add item..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableItems.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {quoteItems.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center border rounded-lg">
                Add items from the RFQ to this quote
              </p>
            ) : (
              <div className="space-y-2">
                {quoteItems.map(qi => {
                  const rfqItem = rfqItems.find(i => i.id === qi.itemId);
                  return (
                    <div key={qi.itemId} className="flex items-center gap-2 p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{qi.itemName}</p>
                        <p className="text-xs text-muted-foreground">
                          Qty: {rfqItem?.quantity} {rfqItem?.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={qi.unitPrice || ''}
                            onChange={(e) => updateQuoteItem(qi.itemId, 'unitPrice', parseFloat(e.target.value) || 0)}
                            placeholder="Price"
                            className="text-right"
                          />
                        </div>
                        <span className="text-sm text-muted-foreground">/{rfqItem?.unit}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeQuoteItem(qi.itemId)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about this quote"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!supplierId || quoteItems.length === 0}>
              {existingQuote ? 'Update' : 'Save'} Quote
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
