import { Link } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export interface ComingPhaseProps {
  title: string;
  subtitle: string;
  phase: number;
  items: string[];
}

export default function ComingPhase({ title, subtitle, phase, items }: ComingPhaseProps) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Construction className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-ink-900">{title} is next up</h2>
              <Badge tone="primary">Phase {phase}</Badge>
            </div>
            <p className="mt-1 text-sm text-ink-500">
              The layout and shared data are ready. This screen will be built in Phase {phase}.
            </p>
          </div>
        </div>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-ink-100 bg-ink-50/60 px-3.5 py-2.5 text-sm text-ink-600"
            >
              {item}
            </li>
          ))}
        </ul>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </Card>
    </div>
  );
}
