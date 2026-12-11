import { useServerReadiness } from '@/hooks/useServerReadiness';
import { Button } from '@/components/ui/Button';

const COPY = {
  warming: {
    title: 'Preparing submission service',
    message:
      'Our secure submission service is starting up. You can continue completing your application while we establish a connection.',
  },
  degraded: {
    title: 'Submission service temporarily unavailable',
    message:
      'We are unable to connect to our submission service at the moment. Your entered information has been preserved. Please wait a moment and try again.',
  },
  unavailable: {
    title: 'Submission service temporarily unavailable',
    message:
      'We are unable to connect to our submission service at the moment. Your entered information has been preserved. Please wait a moment and try again.',
  },
  offline: {
    title: 'No internet connection',
    message: 'Please check your internet connection and try again. Your entered information will remain intact while this page is open.',
  },
} as const;

interface ServerReadinessBannerProps {
  readyMessage?: string;
}

export function ServerReadinessBanner({
  readyMessage = 'Submission service is ready. You can now submit your application.',
}: ServerReadinessBannerProps) {
  const { status, ready, retry } = useServerReadiness();

  if (ready && (status === 'ready' || status === 'idle')) {
    return (
      <p className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-fg" role="status">
        {readyMessage}
      </p>
    );
  }

  const block =
    status === 'offline'
      ? COPY.offline
      : status === 'degraded'
        ? COPY.degraded
        : status === 'unavailable'
          ? COPY.unavailable
          : COPY.warming;

  return (
    <div className="rounded-xl border border-border bg-surface-elevated px-4 py-3" role="status" aria-live="polite">
      <p className="text-sm font-semibold text-fg">{block.title}</p>
      <p className="mt-1 text-sm text-muted">{block.message}</p>
      {(status === 'unavailable' || status === 'degraded' || status === 'offline') && (
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => void retry()}>
          Retry Connection
        </Button>
      )}
    </div>
  );
}

export function submissionButtonLabel(args: {
  ready: boolean;
  status: string;
  submitting: boolean;
  readyLabel: string;
  processingLabel?: string;
}) {
  if (args.submitting) return args.processingLabel || 'Submitting…';
  if (args.ready) return args.readyLabel;
  if (args.status === 'unavailable' || args.status === 'degraded' || args.status === 'offline') {
    return 'Retry Connection';
  }
  return 'Connecting to server...';
}
