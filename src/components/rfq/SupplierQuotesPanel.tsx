import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, Building2, Calendar, Clock, FileCheck } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { RFQItem, SupplierQuote } from '@/types';
import SupplierQuoteDialog from './SupplierQuoteDialog';

interface SupplierQuotesPanelProps {
  rfqId: string;
  rfqItems: RFQItem[];
  quotes: SupplierQuote[];
  onAddQuote: (quote: SupplierQuote) => void;
  onUpdateQuote: (quote: SupplierQuote) => void;
  onDeleteQuote: (quoteId: string) => void;
  canEdit: boolean;
}

export default function SupplierQuotesPanel({
  rfqId,
  rfqItems,
  quotes,
  onAddQuote,
  onUpdateQuote,
  onDeleteQuote,
  canEdit,
}: SupplierQuotesPanelProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<SupplierQuote | undefined>();

  const handleAddClick = () => {
    setEditingQuote(undefined);
    setDialogOpen(true);
  };

  const handleEditClick = (quote: SupplierQuote) => {
    setEditingQuote(quote);
    setDialogOpen(true);
  };

  const handleSave = (quote: SupplierQuote) => {
    if (editingQuote) {
      onUpdateQuote(quote);
    } else {
      onAddQuote(quote);
    }
  };

  const calculateQuoteTotal = (quote: SupplierQuote) => {
    return quote.items.reduce((sum, qi) => {
      const rfqItem = rfqItems.find(i => i.id === qi.itemId);
      return sum + (qi.unitPrice * (rfqItem?.quantity || 0));
    }, 0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Supplier Quotes ({quotes.length})</h3>
        {canEdit && (
          <Button size="sm" onClick={handleAddClick}>
            <Plus className="h-4 w-4 mr-1" /> Add Quote
          </Button>
        )}
      </div>

      {quotes.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              No supplier quotes yet. Request pricing from suppliers to compare.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {quotes.map(quote => {
            const total = calculateQuoteTotal(quote);
            const isExpired = quote.validUntil && new Date(quote.validUntil) < new Date();

            return (
              <Card key={quote.id} className={cn(isExpired && 'opacity-70')}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <CardTitle className="text-base">{quote.supplierName}</CardTitle>
                    </div>
                    {canEdit && (
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEditClick(quote)}>
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDeleteQuote(quote.id)}>
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {quote.leadTime && (
                      <Badge variant="outline" className="gap-1">
                        <Clock className="h-3 w-3" /> {quote.leadTime}
                      </Badge>
                    )}
                    {quote.incoterms && (
                      <Badge variant="outline">{quote.incoterms}</Badge>
                    )}
                    {quote.validUntil && (
                      <Badge 
                        variant={isExpired ? 'destructive' : 'outline'} 
                        className="gap-1"
                      >
                        <Calendar className="h-3 w-3" />
                        {isExpired ? 'Expired' : `Valid until ${format(new Date(quote.validUntil), 'MMM d')}`}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1 text-sm">
                    {quote.items.map(qi => {
                      const rfqItem = rfqItems.find(i => i.id === qi.itemId);
                      return (
                        <div key={qi.itemId} className="flex justify-between">
                          <span className="text-muted-foreground">{qi.itemName}</span>
                          <span>£{qi.unitPrice.toFixed(2)}/{rfqItem?.unit}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t flex justify-between font-medium">
                    <span>Total</span>
                    <span className="text-primary">£{total.toLocaleString()}</span>
                  </div>

                  {quote.notes && (
                    <p className="text-xs text-muted-foreground italic">
                      {quote.notes}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <SupplierQuoteDialog
        rfqId={rfqId}
        rfqItems={rfqItems}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
        existingQuote={editingQuote}
      />
    </div>
  );
}
