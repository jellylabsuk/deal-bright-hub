import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { STATUS_CONFIG } from '@/data/statusConfig';
import { 
  Building2, 
  Palette, 
  Users, 
  FileText,
  GripVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Settings() {
  const { isManager } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isManager) {
      navigate('/dashboard', { replace: true });
    }
  }, [isManager, navigate]);

  if (!isManager) {
    return null;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-muted-foreground">
          Manage your organization settings
        </p>
      </div>

      {/* Company Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Company Details
          </CardTitle>
          <CardDescription>
            These details appear on your quotes and proformas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input id="companyName" defaultValue="Sheffield Trading Ltd" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="registrationNumber">Registration Number</Label>
              <Input id="registrationNumber" placeholder="e.g., 12345678" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vatNumber">VAT Number</Label>
              <Input id="vatNumber" placeholder="e.g., GB123456789" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" placeholder="+44 114 XXX XXXX" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" placeholder="Company address" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bankDetails">Bank Details (for quotes)</Label>
            <Input id="bankDetails" placeholder="Account details for payment" />
          </div>
          <Button>Save Company Details</Button>
        </CardContent>
      </Card>

      {/* Pipeline Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Pipeline Statuses
          </CardTitle>
          <CardDescription>
            Configure your RFQ workflow stages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {STATUS_CONFIG.map((status, index) => (
              <div 
                key={status.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                <div className={cn('w-3 h-3 rounded-full', status.color)} />
                <span className="flex-1 font-medium">{status.label}</span>
                <Badge variant="outline" className="text-xs">
                  {index + 1}
                </Badge>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Note: Pipeline status editing is not available in demo mode. 
            Connect to Firebase to enable full configuration.
          </p>
        </CardContent>
      </Card>

      {/* Quote Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Quote Settings
          </CardTitle>
          <CardDescription>
            Default settings for quote generation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label>Include VAT by default</Label>
              <p className="text-sm text-muted-foreground">
                Add VAT to all new quotes
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="defaultVat">Default VAT Rate (%)</Label>
              <Input id="defaultVat" type="number" defaultValue="20" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="defaultMargin">Default Margin (%)</Label>
              <Input id="defaultMargin" type="number" defaultValue="15" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quoteValidity">Quote Validity (days)</Label>
              <Input id="quoteValidity" type="number" defaultValue="14" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Default Currency</Label>
              <Input id="currency" defaultValue="GBP" />
            </div>
          </div>
          <Button>Save Quote Settings</Button>
        </CardContent>
      </Card>

      {/* Team Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Members
          </CardTitle>
          <CardDescription>
            Manage user accounts and roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-medium">
                  ST
                </div>
                <div>
                  <p className="font-medium">Sarah Thompson</p>
                  <p className="text-sm text-muted-foreground">sarah.manager@sheffield-trading.com</p>
                </div>
              </div>
              <Badge>Manager</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-medium">
                  JW
                </div>
                <div>
                  <p className="font-medium">James Wilson</p>
                  <p className="text-sm text-muted-foreground">james.agent@sheffield-trading.com</p>
                </div>
              </div>
              <Badge variant="secondary">Agent</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-medium">
                  ED
                </div>
                <div>
                  <p className="font-medium">Emma Davis</p>
                  <p className="text-sm text-muted-foreground">emma.agent@sheffield-trading.com</p>
                </div>
              </div>
              <Badge variant="secondary">Agent</Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Note: User management requires Firebase Authentication. 
            Connect your Firebase project to add/remove team members.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
