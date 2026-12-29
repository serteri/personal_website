import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { LOGO } from '@/lib/brand';

export const dynamic = 'force-static';

// Social card served at a stable URL (/og) so every page's metadata can point at it.
export async function GET() {
    const file = await readFile(join(process.cwd(), 'public', LOGO.src));
    const logo = `data:image/svg+xml;base64,${file.toString('base64')}`;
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
                <div style={{ display: 'flex' }}>
                    <img src={logo} width={727} height={100} alt="" />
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
