'use client'

import { useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import { track } from '@/lib/analytics'
import { APP_STATUSES, APP_TECHNOLOGIES, appDetailsSchema } from '@/lib/appEnquiry'

const FormSchema = appDetailsSchema.extend({
    name: z.string().trim().min(2, 'Please enter your name.').max(100),
    email: z.string().trim().min(1, 'Email is required.').email('Please enter a valid email address.'),
    phone: z.string().trim().regex(/^(\+?[\d\s()-]{6,30})?$/, 'Please enter a valid phone number.').optional(),
    website: z.string().optional(), // honeypot
})
type FormValues = z.infer<typeof FormSchema>

const field = 'mt-1 block w-full rounded-xl border border-neutral-300 bg-white p-3 text-neutral-900 focus:border-blue-600 focus:outline focus:outline-2 focus:outline-blue-600'
const label = 'block text-sm font-medium text-neutral-800'

function FieldError({ id, message }: { id: string; message?: string }) {
    return message ? <p id={id} className="mt-1 text-sm text-red-700">{message}</p> : null
}

export default function AppRescueForm() {
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
    const [error, setError] = useState('')
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({ resolver: zodResolver(FormSchema), defaultValues: { technologies: [] } })

    const invalid = (name: keyof FormValues) => ({ 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `r-${name}-error` : undefined })

    const onSubmit: SubmitHandler<FormValues> = async ({ name, email, phone, website, ...app }) => {
        setStatus('sending')
        setError('')
        try {
            const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, phone, website, app }) })
            const body = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(body.message || 'Something went wrong. Please try again.')
            // A fixed label only: nothing the visitor typed goes to analytics.
            if (!website) track('contact_form_submit', { form: 'app_rescue' })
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
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl font-semibold text-neutral-900">Enquiry sent</h3>
                <p className="mt-2 text-neutral-700">We’ll reply by email, usually within one business day. Please don’t send passwords, keys or code until we have agreed how to share access.</p>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Honeypot: hidden from people, bots tend to fill it */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label>Website <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} /></label>
            </div>

            <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                Please don’t include passwords, API keys, database credentials, private repository links, customer records or files. A description is enough to start.
            </p>

            <fieldset aria-describedby={errors.technologies ? 'r-technologies-error' : undefined}>
                <legend className={label}>What does your app use?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                    {APP_TECHNOLOGIES.map((t) => (
                        <label key={t} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-neutral-300 px-4 text-sm text-neutral-800 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50">
                            <input type="checkbox" value={t} {...register('technologies')} className="h-4 w-4 accent-blue-600" />
                            {t}
                        </label>
                    ))}
                </div>
                <FieldError id="r-technologies-error" message={errors.technologies?.message} />
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="r-builtWith" className={label}>Built with <span className="font-normal text-neutral-500">(optional)</span></label>
                    <input id="r-builtWith" placeholder="Lovable, Bolt, Cursor, a freelancer…" {...register('builtWith')} {...invalid('builtWith')} className={field} />
                    <FieldError id="r-builtWith-error" message={errors.builtWith?.message} />
                </div>
                <div>
                    <label htmlFor="r-status" className={label}>Where is it now?</label>
                    <select id="r-status" defaultValue="" {...register('status')} {...invalid('status')} className={`${field} min-h-[50px]`}>
                        <option value="" disabled>Choose one…</option>
                        {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <FieldError id="r-status-error" message={errors.status?.message} />
                </div>
            </div>

            <div>
                <label htmlFor="r-problem" className={label}>What is the main problem?</label>
                <textarea id="r-problem" rows={4} {...register('problem')} {...invalid('problem')} className={field} />
                <FieldError id="r-problem-error" message={errors.problem?.message} />
            </div>
            <div>
                <label htmlFor="r-outcome" className={label}>What do you want to be able to do?</label>
                <textarea id="r-outcome" rows={3} {...register('outcome')} {...invalid('outcome')} className={field} />
                <FieldError id="r-outcome-error" message={errors.outcome?.message} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="r-name" className={label}>Name</label>
                    <input id="r-name" autoComplete="name" {...register('name')} {...invalid('name')} className={field} />
                    <FieldError id="r-name-error" message={errors.name?.message} />
                </div>
                <div>
                    <label htmlFor="r-email" className={label}>Email</label>
                    <input id="r-email" type="email" autoComplete="email" {...register('email')} {...invalid('email')} className={field} />
                    <FieldError id="r-email-error" message={errors.email?.message} />
                </div>
            </div>
            <div>
                <label htmlFor="r-phone" className={label}>Phone <span className="font-normal text-neutral-500">(optional)</span></label>
                <input id="r-phone" type="tel" autoComplete="tel" {...register('phone')} {...invalid('phone')} className={field} />
                <FieldError id="r-phone-error" message={errors.phone?.message} />
            </div>

            {status === 'error' && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

            <button
                type="submit"
                disabled={status === 'sending'}
                className="min-h-[48px] w-full rounded-full bg-blue-600 px-6 text-base font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-zinc-400"
            >
                {status === 'sending' ? 'Sending…' : 'Send app enquiry'}
            </button>
            <p className="text-sm text-neutral-600">
                We use these details only to reply to your enquiry. See our <a href="/privacy-policy" className="font-medium underline underline-offset-4">privacy policy</a>.
            </p>
        </form>
    )
}
