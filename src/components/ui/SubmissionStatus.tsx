export function SubmissionStatus({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-fg" role="status">
      We are securely processing your application. Please do not close this page.
    </p>
  );
}
