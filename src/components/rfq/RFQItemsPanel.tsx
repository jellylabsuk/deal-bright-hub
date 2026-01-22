import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Check, X, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RFQItem } from '@/types';
import { z } from 'zod';

const itemSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200, 'Name too long'),
  description: z.string().max(1000, 'Description too long').optional(),
  specifications: z.string().max(2000, 'Specifications too long').optional(),
  quantity: z.number().min(0.01, 'Quantity must be positive'),
  unit: z.string().trim().min(1, 'Unit is required').max(50, 'Unit too long'),
  targetPrice: z.number().min(0, 'Price must be positive').optional(),
});

interface RFQItemsPanelProps {
  rfqId: string;
  items: RFQItem[];
  onAddItem: (item: Omit<RFQItem, 'id' | 'rfqId'>) => void;
  onUpdateItem: (itemId: string, updates: Partial<RFQItem>) => void;
  onDeleteItem: (itemId: string) => void;
  canEdit: boolean;
}

interface ItemFormData {
  name: string;
  description: string;
  specifications: string;
  quantity: string;
  unit: string;
  targetPrice: string;
}

const emptyFormData: ItemFormData = {
  name: '',
  description: '',
  specifications: '',
  quantity: '1',
  unit: 'pcs',
  targetPrice: '',
};

export default function RFQItemsPanel({
  rfqId,
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  canEdit,
}: RFQItemsPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ItemFormData>(emptyFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAndSubmit = (isEdit: boolean) => {
    const data = {
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      specifications: formData.specifications.trim() || undefined,
      quantity: parseFloat(formData.quantity) || 0,
      unit: formData.unit.trim(),
      targetPrice: formData.targetPrice ? parseFloat(formData.targetPrice) : undefined,
    };

    const result = itemSchema.safeParse(data);
    
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach(err => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    if (isEdit && editingId) {
      onUpdateItem(editingId, data);
      setEditingId(null);
    } else {
      onAddItem(data);
      setIsAdding(false);
    }
    setFormData(emptyFormData);
  };

  const startEditing = (item: RFQItem) => {
    setEditingId(item.id);
    setIsAdding(false);
    setFormData({
      name: item.name,
      description: item.description || '',
      specifications: item.specifications || '',
      quantity: item.quantity.toString(),
      unit: item.unit,
      targetPrice: item.targetPrice?.toString() || '',
    });
    setErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData(emptyFormData);
    setErrors({});
  };

  const startAdding = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData(emptyFormData);
    setErrors({});
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Line Items ({items.length})</h3>
        {canEdit && !isAdding && !editingId && (
          <Button size="sm" onClick={startAdding}>
            <Plus className="h-4 w-4 mr-1" /> Add Item
          </Button>
        )}
      </div>

      {/* Add new item form */}
      {isAdding && (
        <ItemForm
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          onSubmit={() => validateAndSubmit(false)}
          onCancel={cancelEditing}
          submitLabel="Add Item"
        />
      )}

      {/* Items list */}
      {items.length === 0 && !isAdding ? (
        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
          <Package className="h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-muted-foreground">No items added yet</p>
          {canEdit && (
            <Button variant="link" onClick={startAdding} className="mt-2">
              Add your first item
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id}>
              {editingId === item.id ? (
                <ItemForm
                  formData={formData}
                  setFormData={setFormData}
                  errors={errors}
                  onSubmit={() => validateAndSubmit(true)}
                  onCancel={cancelEditing}
                  submitLabel="Save Changes"
                />
              ) : (
                <ItemCard
                  item={item}
                  canEdit={canEdit}
                  onEdit={() => startEditing(item)}
                  onDelete={() => onDeleteItem(item.id)}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Item Form Component
interface ItemFormProps {
  formData: ItemFormData;
  setFormData: React.Dispatch<React.SetStateAction<ItemFormData>>;
  errors: Record<string, string>;
  onSubmit: () => void;
  onCancel: () => void;
  submitLabel: string;
}

function ItemForm({ formData, setFormData, errors, onSubmit, onCancel, submitLabel }: ItemFormProps) {
  const handleChange = (field: keyof ItemFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="p-4 border-primary/30 bg-primary/5 animate-fade-in">
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="text-sm font-medium">Item Name *</label>
            <Input
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Steel Bearings SKF 6205"
              className={cn(errors.name && 'border-destructive')}
              maxLength={200}
            />
            {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Quantity *</label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={formData.quantity}
              onChange={(e) => handleChange('quantity', e.target.value)}
              placeholder="100"
              className={cn(errors.quantity && 'border-destructive')}
            />
            {errors.quantity && <p className="text-xs text-destructive mt-1">{errors.quantity}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Unit *</label>
            <Input
              value={formData.unit}
              onChange={(e) => handleChange('unit', e.target.value)}
              placeholder="pcs, kg, m, etc."
              className={cn(errors.unit && 'border-destructive')}
              maxLength={50}
            />
            {errors.unit && <p className="text-xs text-destructive mt-1">{errors.unit}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Target Price (per unit)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">£</span>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={formData.targetPrice}
                onChange={(e) => handleChange('targetPrice', e.target.value)}
                placeholder="0.00"
                className="pl-7"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Optional description"
              rows={2}
              maxLength={1000}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-medium">Specifications</label>
            <Textarea
              value={formData.specifications}
              onChange={(e) => handleChange('specifications', e.target.value)}
              placeholder="Technical specifications, dimensions, material requirements..."
              rows={2}
              maxLength={2000}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t">
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            <X className="h-4 w-4 mr-1" /> Cancel
          </Button>
          <Button type="button" size="sm" onClick={onSubmit}>
            <Check className="h-4 w-4 mr-1" /> {submitLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}

// Item Card Component
interface ItemCardProps {
  item: RFQItem;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function ItemCard({ item, canEdit, onEdit, onDelete }: ItemCardProps) {
  return (
    <Card className="p-4 group hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h4 className="font-medium">{item.name}</h4>
            <span className="text-sm text-muted-foreground">
              {item.quantity} {item.unit}
            </span>
          </div>
          
          {item.description && (
            <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
          )}
          
          {item.specifications && (
            <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mt-2">
              <span className="font-medium">Specs:</span> {item.specifications}
            </p>
          )}
          
          {item.targetPrice && (
            <p className="text-sm mt-2">
              <span className="text-muted-foreground">Target:</span>{' '}
              <span className="font-medium">£{item.targetPrice.toFixed(2)}</span>
              <span className="text-muted-foreground">/{item.unit}</span>
            </p>
          )}
        </div>

        {canEdit && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
