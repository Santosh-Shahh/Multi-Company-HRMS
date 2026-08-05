import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, FileText, Upload } from 'lucide-react';

export default function MyDocuments() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Personal Repository</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Documents & Credentials
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your offer letter, employment agreement, tax forms, and uploaded identity verification files.
          </p>
        </div>

        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
          <Upload className="h-4 w-4" /> Upload Document
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4">
        <h3 className="text-base font-semibold text-foreground">Official Employment Documents</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { title: 'Employment Agreement 2023.pdf', category: 'Contract', date: 'Sep 15, 2023', size: '2.4 MB' },
            { title: 'Offer Letter - Acme Corp.pdf', category: 'Onboarding', date: 'Aug 28, 2023', size: '1.1 MB' },
            { title: 'Tax W-4 Declaration Form.pdf', category: 'Tax & Compliance', date: 'Jan 10, 2026', size: '850 KB' },
            { title: 'Passport_Identity_Copy.pdf', category: 'Verification', date: 'Sep 15, 2023', size: '3.2 MB' },
          ].map((doc, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{doc.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {doc.category} • {doc.date} • {doc.size}
                  </div>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="h-8 gap-1 text-xs text-primary">
                <Download className="h-3.5 w-3.5" /> Download
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
