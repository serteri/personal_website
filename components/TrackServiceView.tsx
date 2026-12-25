'use client';

import { useEffect, useRef } from 'react';
import { track } from '@/lib/analytics';

export default function TrackServiceView({ service }: { service: string }) {
    const sent = useRef<string | null>(null);
    useEffect(() => {
        if (sent.current === service) return; // React Strict Mode runs effects twice
        sent.current = service;
        track('service_view', { service_name: service });
    }, [service]);
    return null;
}
