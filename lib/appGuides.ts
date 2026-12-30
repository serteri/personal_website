// Guides for founders with AI-built web apps. Each one links to the AI App Rescue service.
// Facts about other products: see the sources on each guide. Add sourcesChecked only after reading those pages.
import type { Guide } from './guides';

const rescue = { href: '/services/ai-app-rescue', label: 'AI App Rescue: assessment and repair' };
const written = '2026-12-30';

export const appGuides: Guide[] = [
    {
        slug: 'fix-broken-lovable-app-before-launch',
        title: 'How to fix a broken Lovable app before launch',
        seoTitle: 'How to Fix a Broken Lovable App Before Launch',
        description: 'Lovable app blank, losing data or working only in preview? A step-by-step way to find the failing layer and fix it without making it worse.',
        updated: written,
        intro: 'When an app breaks, the tempting move is to keep prompting until something changes. That often fixes one symptom and creates another. Work out which layer is failing first, then change one thing at a time.',
        sections: [
            {
                heading: 'About these steps',
                paragraphs: ['These are general debugging steps for web apps. We have not tested them inside a Lovable project, and Lovable’s menus and features change, so check its current documentation. Examples marked “untested” have not been run against the service they refer to.'],
            },
            {
                heading: '1. Stop and save where you are',
                list: [
                    'Note the last version that worked, using your builder’s version history if it has one.',
                    'Get the code into Git if it isn’t already, so you can see exactly which files each change touched.',
                    'Back up the database separately. Reverting code does not undo changes to your data or database structure.',
                ],
            },
            {
                heading: '2. Write the fault down before asking for a fix',
                paragraphs: ['A precise description is useful to you, to the AI tool and to anyone you hire. Fill in this template.'],
                code: {
                    label: 'Fault report template',
                    text: `Who:       signed in as a normal user (not the admin)
Steps:     1. Open /projects  2. Click "New"  3. Save
Expected:  the project appears in the list
Actual:    the form closes, the list stays empty
Where:     published site only; the preview works
Started:   after adding team invitations`,
                },
            },
            {
                heading: '3. Find the failing layer',
                paragraphs: ['Open your browser’s developer tools (F12 on most computers), repeat the steps and look at the Console and Network tabs. Match what you see.'],
                list: [
                    'Blank page and a red error in the Console: the front end is crashing. Check the first error, not the last. A missing environment variable is a common cause after moving hosts.',
                    'A request returns 401 or 403: the user isn’t signed in as far as the server is concerned, or an access rule is refusing them.',
                    'A request returns 500: the server code failed. The reason is usually in the backend or function logs, not in the browser.',
                    'No error, but the list is empty: with Supabase row level security switched on and no matching read policy, a query returns no rows rather than an error.',
                    'Pages work when clicked but show 404 when refreshed on your own host: a single-page app needs the host to serve the same file for every route.',
                    'Sign-in works in the preview but not on your domain: check the allowed site and redirect URLs in your authentication settings.',
                ],
            },
            {
                heading: 'Example: the empty list with no error',
                paragraphs: [
                    'Log both values that the database call returns. An empty array with a null error, while you can see rows in the dashboard, points to an access policy or a filter rather than a broken screen.',
                ],
                code: {
                    label: 'Temporary debugging code, untested example (remove afterwards)',
                    text: `const { data, error } = await supabase.from('projects').select('*');
console.log({ data, error });
// { data: [], error: null }  -> check the SELECT policy and any filters
// { data: null, error: {…} } -> read error.message`,
                },
            },
            {
                heading: 'Example: 404 on refresh after moving to Vercel',
                paragraphs: ['If your project is a Vite single-page app, this file in the project root sends every route to the app. Don’t use it for a server-rendered project: check which you have first.'],
                code: {
                    label: 'vercel.json, untested example',
                    text: `{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}`,
                },
            },
            {
                heading: '4. Then fix one thing',
                list: [
                    'If the same error returns after an automatic fix, stop repeating it.',
                    'Ask the AI tool for the root cause and the files involved before it changes any code.',
                    'Ask for the smallest change that fixes your written fault, then repeat your steps.',
                    'If fixes have tangled the code, revert to the working version and describe the fault again.',
                ],
            },
            {
                heading: '5. Before you launch, run this on the published site',
                list: [
                    'Sign up with a new email address, sign out, sign in and reset the password.',
                    'Use two test accounts and confirm neither can see the other’s records.',
                    'Refresh every main page and open one from a pasted link.',
                    'Complete a test payment and confirm access changes, if you charge money.',
                    'Do the main task on a phone.',
                ],
            },
            {
                heading: 'When to get someone else to look',
                paragraphs: ['Get help if the same fault keeps returning, if fixing it means changing how data is stored or who can access it, or if real users or payments are already affected. Our AI App Rescue work starts with an assessment and an agreed scope, so you know what will be changed before it is. Projects using Supabase are assessed individually, and we say whether we can help before quoting.'],
            },
        ],
        sources: [
            { label: 'Supabase: row level security', url: 'https://supabase.com/docs/guides/database/postgres/row-level-security' },
        ],
        cta: { heading: 'Stuck on the same fault?', text: 'Tell us what it does and what it should do. Please don’t send passwords or keys.' },
        related: rescue,
    },
    {
        slug: 'stripe-payments-not-working-ai-built-app',
        title: 'Stripe payments not working in your AI-built app?',
        seoTitle: 'Stripe Payments Not Working in Your AI App?',
        description: 'Paid but no access, webhook errors, or fine in test and broken live: how to diagnose Stripe in a Lovable, Bolt or Cursor app, with code.',
        updated: written,
        intro: 'First decide which of three faults you have: checkout won’t open, the customer pays but your app doesn’t change, or it works in test mode and fails live. Each has different causes.',
        sections: [
            {
                heading: 'Checkout won’t open',
                list: [
                    'Read the server or function log for Stripe’s error message.',
                    '“No such price” usually means the price ID and the secret key are from different modes or accounts.',
                    'The secret key belongs on the server only. Anything in browser code is public.',
                    'Check the success and cancel URLs point at your real domain, not localhost or a preview address.',
                ],
            },
            {
                heading: 'The customer pays but gets nothing',
                paragraphs: ['Stripe tells your app about payments by sending a webhook. In the Stripe dashboard, open your webhook destination and look at recent deliveries.'],
                list: [
                    'No deliveries at all: there is no endpoint for this mode, or it isn’t subscribed to the event.',
                    '400: signature verification failed. Check the signing secret and that the code verifies the raw request body.',
                    '401: something in front of your function requires a login. Stripe can’t log in.',
                    '404 or a 3xx redirect: wrong address. Stripe treats a redirect as a failure, so use the final URL (with or without “www”).',
                    '500: your code threw an error. Read the log for that request.',
                    '200 but nothing changed: the code ignores that event type, can’t tell which user paid, or its database update matched no rows.',
                ],
            },
            {
                heading: 'A webhook handler for Next.js',
                paragraphs: [
                    'When you create the Checkout Session, set client_reference_id to your user’s ID so the webhook knows who paid. In the handler, read the body as text. Parsing it as JSON first breaks signature verification.',
                    'We tested this handler with locally signed sample events. We have not run it against a Stripe account, so try it in your own sandbox first.',
                ],
                code: {
                    label: 'app/api/stripe/webhook/route.ts',
                    text: `import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  const body = await request.text(); // raw body, not request.json()
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      request.headers.get('stripe-signature')!,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response('Bad signature', { status: 400 });
  }

  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  ) {
    const session = event.data.object;
    if (session.payment_status !== 'unpaid') {
      await grantAccess(session.client_reference_id, session.id);
    }
  }
  return new Response('ok');
}

// Replace with your database update. It must be safe to run twice,
// and it should throw if no user was updated, so Stripe retries.
async function grantAccess(userId: string | null, sessionId: string) {
  throw new Error(\`Not implemented: \${userId} \${sessionId}\`);
}`,
                },
            },
            {
                heading: 'Using Supabase Edge Functions instead',
                paragraphs: [
                    'We have not deployed or tested an Edge Function for this guide, so follow Supabase’s own example, linked below. Two things to check: the function must not require a Supabase login token (keep the Stripe signature check), and signature verification there uses constructEventAsync.',
                    'Database updates from a webhook have no signed-in user. They need a server-side secret key; with the public key, row level security can leave the update changing nothing.',
                ],
                code: {
                    label: 'supabase/config.toml, untested example',
                    text: `[functions.stripe-webhook]
verify_jwt = false`,
                },
            },
            {
                heading: 'Duplicates, retries and order',
                list: [
                    'The same event can arrive more than once. Make the update idempotent, for example by storing the Checkout Session ID in a column that must be unique.',
                    'If you also record processed event IDs, record them after the work succeeds. Recording first and then failing makes the retry skip the work.',
                    'In live mode Stripe retries failed deliveries for up to three days. Test mode retries far less.',
                    'Events can arrive out of order. Don’t assume one has already been handled.',
                    'The success page is not proof of payment. Customers close tabs, and anyone can visit a URL.',
                    'For subscriptions, also handle renewals, failed payments and cancellations, or access will never be removed.',
                ],
            },
            {
                heading: 'Test it before real money',
                paragraphs: ['With the Stripe CLI, forward test events to your machine. The CLI prints its own signing secret, which differs from the one for your dashboard endpoint.'],
                code: {
                    label: 'Two terminals, not run against a Stripe account',
                    text: `stripe listen --events checkout.session.completed \\
  --forward-to localhost:3000/api/stripe/webhook

stripe trigger checkout.session.completed`,
                },
            },
            {
                heading: 'Then run one full checkout',
                paragraphs: ['A triggered event doesn’t carry your user ID, so also pay once through your own app in test mode with a Stripe test card. Check that access appears, then cancel or refund and check that it goes away.'],
            },
            {
                heading: 'Works in test, fails live',
                list: [
                    'Live mode needs its own secret key, price IDs, webhook endpoint and signing secret.',
                    'Check the variables are set on the production environment, then redeploy.',
                    'Never paste a live key into a chat with an AI tool or a support form. If one has been exposed, replace it in Stripe.',
                ],
            },
        ],
        sources: [
            { label: 'Stripe: receive events in your webhook endpoint', url: 'https://docs.stripe.com/webhooks' },
            { label: 'Stripe: fulfil orders', url: 'https://docs.stripe.com/checkout/fulfillment' },
            { label: 'Stripe CLI reference', url: 'https://docs.stripe.com/stripe-cli/use-cli' },
            { label: 'Supabase: handling Stripe webhooks', url: 'https://supabase.com/docs/guides/functions/examples/stripe-webhooks' },
        ],
        cta: { heading: 'Money taken but access not granted?', text: 'Describe where it stops. Send no keys, customer details or card data.' },
        related: rescue,
    },
    {
        slug: 'ai-built-app-security-checklist',
        title: 'AI-built app security: a practical pre-launch checklist',
        seoTitle: 'AI-Built App Security: Pre-Launch Checklist',
        description: 'Eight security tests you can run on a Lovable, Bolt or Cursor app before launch: exposed keys, access rules, APIs, payments and backups.',
        updated: written,
        intro: 'A checklist only helps if you can tell whether you pass. Each item here is a test with a result. Run them on an app you own, with test accounts and made-up data.',
        sections: [
            {
                heading: '1. Are secret keys in the browser bundle?',
                paragraphs: ['Build the app and search what gets sent to visitors: dist for a Vite app, .next/static for Next.js. Variables prefixed VITE_ or NEXT_PUBLIC_ are copied into that code.'],
                code: {
                    label: 'Run in the project folder',
                    text: `npm run build
grep -rnE "sk_live_|sk_test_|whsec_|sb_secret_|PRIVATE KEY" dist .next/static 2>/dev/null

# Older Supabase keys start with eyJ. Find them, then check each one's role.
grep -rhoE "eyJ[A-Za-z0-9_-]+\\.eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+" dist .next/static 2>/dev/null | sort -u`,
                },
            },
            {
                heading: 'Reading the result',
                list: [
                    'A secret Stripe key, webhook secret or Supabase secret key: replace it now, then move the code that uses it to the server.',
                    'A token starting eyJ: decode its middle part. A role of “anon” is meant to be public. “service_role” is not: it bypasses row level security.',
                    'No matches does not prove there are no secrets. Other providers use other formats.',
                ],
            },
            {
                heading: '2. Were secrets committed in the past?',
                paragraphs: ['Deleting a key from the current file leaves it in the history. Any line this prints is a commit to inspect, and any real key found needs replacing.'],
                code: {
                    label: 'Search all Git history',
                    text: `git log --all --oneline -E -G "sk_live_|sb_secret_|whsec_[A-Za-z0-9]|PRIVATE KEY"`,
                },
            },
            {
                heading: '3. Can one user reach another’s data?',
                paragraphs: ['Create two test accounts. As the first, make a record and note its ID. As the second, try to open, change and delete it, both through the page address and by repeating the request from the Network tab. All three should be refused.'],
            },
            {
                heading: '4. Do admin pages and APIs refuse strangers?',
                paragraphs: ['Hiding a menu item is not access control. Call your API routes while signed out and expect 401 or 403, not data.'],
                code: {
                    label: 'Use your own address',
                    text: `curl -i https://your-app.example/api/admin/users`,
                },
            },
            {
                heading: '5. Supabase: what can the public key read?',
                paragraphs: ['The public (anon or publishable) key is visible to visitors by design, so row level security is what protects your tables. Run this against a table that has test rows. Private data should come back as [] or an error. Repeat for every table, and also try writing.'],
                code: {
                    label: 'Untested example. Public key only, never the secret key',
                    text: `curl "https://YOUR-PROJECT.supabase.co/rest/v1/profiles?select=*" \\
  -H "apikey: YOUR_PUBLIC_KEY"`,
                },
            },
            {
                heading: '6. Does the server trust the browser?',
                list: [
                    'Change a price, plan or user ID in a request. The server should look these up itself.',
                    'Send empty, very long and wrong-type values. You should get a clear refusal, not a crash.',
                    'Check payment webhooks verify signatures.',
                ],
            },
            {
                heading: '7. Can someone run up your bill?',
                paragraphs: ['Anything that sends email or SMS, calls an AI model or stores uploads needs a limit on the server, per user and overall. Test it in a safe environment with the provider’s test mode, and set a spending cap or alert where the provider offers one.'],
            },
            {
                heading: '8. Can you recover?',
                list: [
                    'Run npm audit --omit=dev and look at high and critical findings. Read each one before upgrading.',
                    'Restore a backup into a separate database once, and check the data is there.',
                    'Know how to replace each key and who gets told if something leaks.',
                ],
            },
            {
                heading: 'What passing does not mean',
                paragraphs: ['These tests catch common mistakes. They are not a penetration test or a compliance assessment, and passing them does not make an app secure. If you handle health, financial or children’s data, get a qualified review. If a test fails and you’re unsure how to fix it safely, our Application Health Check is a narrow, written assessment of one app.'],
            },
        ],
        sources: [
            { label: 'Supabase: securing your data', url: 'https://supabase.com/docs/guides/database/secure-data' },
            { label: 'Supabase: row level security', url: 'https://supabase.com/docs/guides/database/postgres/row-level-security' },
            { label: 'Next.js: environment variables', url: 'https://nextjs.org/docs/pages/guides/environment-variables' },
        ],
        cta: { heading: 'Failed a test?', text: 'Tell us which one. Don’t send the key or the data you found.' },
        related: rescue,
    },
];
