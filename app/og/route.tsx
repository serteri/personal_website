import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

// Social card served at a stable URL (/og) so every page's metadata can point at it.
export function GET() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: '#F8FAFC',
                    color: '#0F172A',
                    padding: 72,
                    borderTop: '16px solid #0F172A',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: 40, height: 40, background: '#2563EB', marginRight: 24 }} />
                    <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>ALTIQDESIGN</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: 28, color: '#475569', letterSpacing: 4, marginBottom: 20 }}>BRISBANE</div>
                    <div style={{ fontSize: 60, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.1 }}>
                        Web Design, Software & AI Solutions
                    </div>
                </div>
            </div>
        ),
        { width: 1200, height: 630 }
    );
}
