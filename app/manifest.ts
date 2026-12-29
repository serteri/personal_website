import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Altiq Design',
        short_name: 'Altiq Design',
        start_url: '/',
        display: 'browser',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [192, 512].map((s) => ({ src: `/brand/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
    };
}
