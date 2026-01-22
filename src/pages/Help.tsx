import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Inbox, 
  Kanban, 
  FileText, 
  DollarSign, 
  CheckCircle2, 
  HelpCircle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

const workflowSteps = [
  {
    icon: Inbox,
    title: '1. Receive Emails',
    description: 'Incoming RFQ requests appear in your Inbox. Review the email content and convert to a formal RFQ.',
  },
  {
    icon: Kanban,
    title: '2. Manage in Pipeline',
    description: 'Claim RFQs and move them through the pipeline stages. Use the Kanban board or List view.',
  },
  {
    icon: FileText,
    title: '3. Request Supplier Quotes',
    description: 'Contact suppliers for pricing. Add their quotes to the RFQ to compare options.',
  },
  {
    icon: DollarSign,
    title: '4. Build Client Quote',
    description: 'Select the best supplier prices, add your margin, and generate a professional PDF quote.',
  },
  {
    icon: CheckCircle2,
    title: '5. Complete the Deal',
    description: 'Track client approval, payment confirmation, and order placement through to delivery.',
  },
];

const faqs = [
  {
    question: 'How do I claim an RFQ?',
    answer: 'Click the "Claim" button on any unassigned RFQ card. Once claimed, you become the owner and can manage all aspects of that RFQ.',
  },
  {
    question: 'Can I reassign an RFQ to someone else?',
    answer: 'Managers can reassign RFQs. Agents can release their own RFQs back to the pool for others to claim.',
  },
  {
    question: 'How do I generate a quote PDF?',
    answer: 'Open the RFQ detail page, go to the Quote/Proforma tab, select items and set margins, then click "Generate PDF".',
  },
  {
    question: 'What happens when I mark an RFQ as Lost?',
    answer: 'You\'ll be asked to provide a reason. The RFQ moves to the Lost/Closed status and appears in your completed statistics.',
  },
  {
    question: 'How do I connect to Firebase?',
    answer: 'Create a Firebase project, enable Firestore, Auth, and Storage. Add your Firebase config to the environment variables.',
  },
];

export default function Help() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Help & Support</h2>
        <p className="text-muted-foreground">
          Learn how to use the Sheffield Trading RFQ system
        </p>
      </div>

      {/* Workflow Guide */}
      <Card>
        <CardHeader>
          <CardTitle>RFQ Workflow</CardTitle>
          <CardDescription>
            How to process an RFQ from start to finish
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {workflowSteps.map((step, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <step.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{step.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {step.description}
                  </p>
                </div>
                {index < workflowSteps.length - 1 && (
                  <ArrowRight className="h-5 w-5 text-muted-foreground/50 self-center hidden lg:block" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Stages */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline Stages</CardTitle>
          <CardDescription>
            Understanding the RFQ status progression
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Initial Stages</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• <strong>New:</strong> Just received, needs review</li>
                <li>• <strong>Claimed:</strong> Being worked on by an agent</li>
                <li>• <strong>Pricing Requested:</strong> Waiting for supplier quotes</li>
                <li>• <strong>Prices Received:</strong> Ready to build quote</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Quote & Approval</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• <strong>Quote Building:</strong> Preparing client quote</li>
                <li>• <strong>Quote Sent:</strong> Waiting for client response</li>
                <li>• <strong>Negotiation:</strong> Discussing terms with client</li>
                <li>• <strong>Approved:</strong> Client accepted the quote</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Fulfillment</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• <strong>Payment Pending:</strong> Waiting for payment</li>
                <li>• <strong>Paid:</strong> Payment confirmed</li>
                <li>• <strong>Ordered:</strong> Order placed with supplier</li>
                <li>• <strong>Completed:</strong> Delivered to client</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Closed</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• <strong>Lost/Closed:</strong> Deal didn't proceed (requires reason)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b pb-4 last:border-0 last:pb-0">
                <h4 className="font-medium">{faq.question}</h4>
                <p className="text-sm text-muted-foreground mt-1">{faq.answer}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Firebase Setup */}
      <Card>
        <CardHeader>
          <CardTitle>Firebase Setup Guide</CardTitle>
          <CardDescription>
            Connect your own Firebase project for production use
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Go to the <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Firebase Console</a> and create a new project</li>
            <li>Enable <strong>Firestore Database</strong> in production mode</li>
            <li>Enable <strong>Authentication</strong> with Email/Password provider</li>
            <li>Enable <strong>Storage</strong> for file uploads</li>
            <li>Go to Project Settings → General → Your apps → Add web app</li>
            <li>Copy the Firebase configuration object</li>
            <li>Add the configuration to your environment variables</li>
          </ol>
          <Button variant="outline" asChild>
            <a href="https://firebase.google.com/docs/web/setup" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Firebase Documentation
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
