import { CircleAlert } from 'lucide-react';

// The region stays in the page while empty, so screen readers announce a message when it appears.
export default function FieldError({ id, message }: { id: string; message?: string }) {
    return (
        <span id={id} aria-live="polite" className="block">
            {message && (
                <span className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-red-700">
                    <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    {message}
                </span>
            )}
        </span>
    );
}
