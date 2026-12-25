import Image from 'next/image';

/** A real screenshot of one of our own products (public/projects, 1280×800) in a plain browser frame. */
export default function BrowserShot({ src, alt, host, sizes, priority = false, compact = false, className = '' }: { src: string; alt: string; host: string; sizes: string; priority?: boolean; compact?: boolean; className?: string }) {
    return (
        <div className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}>
            <div className={`${compact ? 'hidden md:flex' : 'flex'} h-7 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3`} aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                <span className="ml-2 truncate text-[11px] text-slate-600">{host}</span>
            </div>
            <Image src={src} alt={alt} width={1280} height={800} sizes={sizes} priority={priority} className="h-auto w-full" />
        </div>
    );
}
