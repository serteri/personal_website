'use client'

import { useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import { track } from '@/lib/analytics'

const FormSchema = z.object({
    name: z.string().trim().min(2, 'Please enter your name.'),
    email: z.string().trim().min(1, 'Email is required.').email('Please enter a valid email address.'),
    business: z.string().trim().max(120).optional(),
    phone: z.string().trim().regex(/^(\+?[\d\s()-]{6,30})?$/, 'Please enter a valid phone number.').optional(),
    message: z.string().trim().min(10, 'Please write at least a sentence or two.').max(2000),
    website: z.string().optional(), // honeypot
})
type FormValues = z.infer<typeof FormSchema>

const field = 'mt-1 block w-full rounded-xl border border-neutral-200 bg-white p-3 text-neutral-900 focus:border-blue-600 focus:outline-none'
const label = 'block text-sm font-medium text-neutral-700'

export default function ContactForm() {
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
    const [error, setError] = useState('')
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({ resolver: zodResolver(FormSchema) })

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        setStatus('sending')
        setError('')
        try {
            const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
            const body = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(body.message || 'Something went wrong. Please try again.')
            if (!data.website) track('contact_form_submit') // honeypot submissions are not enquiries
            reset()
            setStatus('sent')
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
            setStatus('error')
        }
    }

    if (status === 'sent') {
        return (
            <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <Check className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-xl font-bold text-neutral-900">Message sent</h2>
                <p className="mt-2 text-sm text-neutral-700">Thanks for getting in touch. We’ll reply by email, usually within one business day.</p>
                <button type="button" onClick={() => setStatus('idle')} className="mt-5 text-sm font-semibold text-blue-700 hover:underline">
                    Send another message
                </button>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Honeypot: hidden from people, bots tend to fill it */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label>Website <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} /></label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="c-name" className={label}>Name</label>
                    <input id="c-name" autoComplete="name" {...register('name')} className={field} />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                </div>
                <div>
                    <label htmlFor="c-email" className={label}>Email</label>
                    <input id="c-email" type="email" autoComplete="email" {...register('email')} className={field} />
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="c-business" className={label}>Business <span className="font-normal text-neutral-400">(optional)</span></label>
                    <input id="c-business" autoComplete="organization" {...register('business')} className={field} />
                </div>
                <div>
                    <label htmlFor="c-phone" className={label}>Phone <span className="font-normal text-neutral-400">(optional)</span></label>
                    <input id="c-phone" type="tel" autoComplete="tel" {...register('phone')} className={field} />
                    {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                </div>
            </div>
            <div>
                <label htmlFor="c-message" className={label}>Message</label>
                <textarea id="c-message" rows={6} placeholder="What are you looking to build or fix?" {...register('message')} className={field} />
                {errors.message && <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>}
            </div>

            {status === 'error' && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
            )}

            <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full rounded-full bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
            >
                {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
        </form>
    )
}
