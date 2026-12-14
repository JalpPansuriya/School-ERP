import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';

export default function NotFound() {
  return (
    <Card>
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="Page not found"
        description="The page you are looking for does not exist in this demo."
        action={
          <Link
            to="/dashboard"
            className="inline-flex h-11 items-center rounded-xl bg-primary-600 px-5 text-sm font-semibold text-white shadow-lift transition hover:bg-primary-700"
          >
            Go to dashboard
          </Link>
        }
      />
    </Card>
  );
}
