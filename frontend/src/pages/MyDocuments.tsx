import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, FileText, Upload, ShieldCheck, FolderCheck, Lock } from 'lucide-react';

export default function MyDocuments() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Personal Repository</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Documents &amp; Credentials
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your employment agreements, offer letters, tax declarations, and identity verification files.
          </p>
        </div>

        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold self-start sm:self-auto">
          <Upload className="h-4 w-4" /> Upload Document
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <FolderCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Stored Documents</p>
            <p className="text-xl font-bold text-foreground mt-0.5">8 Files</p>
          </div>
        </Card>
        <Card className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Verification Status</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5">100% Verified</p>
          </div>
        </Card>
        <Card className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Storage Encryption</p>
            <p className="text-xl font-bold text-purple-600 mt-0.5">AES-256 Bit</p>
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4">
        <h3 className="text-base font-semibold text-foreground">Official Employment Documents</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { title: 'Employment Agreement 2023.pdf', category: 'Contract', date: 'Sep 15, 2023', size: '2.4 MB' },
            { title: 'Offer Letter - SwiftDesk.pdf', category: 'Onboarding', date: 'Aug 28, 2023', size: '1.1 MB' },
            { title: 'Tax W-4 Declaration Form.pdf', category: 'Tax & Compliance', date: 'Jan 10, 2026', size: '850 KB' },
            { title: 'Passport_Identity_Copy.pdf', category: 'Verification', date: 'Sep 15, 2023', size: '3.2 MB' },
            { title: 'Degree_Certificate_Verified.pdf', category: 'Education', date: 'Sep 10, 2023', size: '1.8 MB' },
            { title: 'Relieving_Letter_Previous.pdf', category: 'Experience', date: 'Aug 15, 2023', size: '920 KB' },
          ].map((doc, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">{doc.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {doc.category} • {doc.date} • {doc.size}
                  </div>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="h-8 gap-1.5 text-xs text-primary hover:bg-primary/10">
                <Download className="h-3.5 w-3.5" /> Download
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
