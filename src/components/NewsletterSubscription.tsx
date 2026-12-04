'use client';

import { useState } from 'react';

// Same check as the newsletter API: one @, no spaces, a dot in the domain,
// at most 254 characters. The API checks again, since anyone can call it.
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const isEmail = (v: string) => v.length <= 254 && EMAIL.test(v);

export default function NewsletterSubscription() {
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const busy = status === 'loading' || status === 'success';

  return (
    <section id="newsletter" className="newsletter" aria-label="Newsletter">
      <div className="nl-copy">
        <p className="kicker">Newsletter</p>
        <h2>Get the Atlas updates by email</h2>
        <p>
          New services, re-checked companies and changes in who owns what.
          Unsubscribe any time.
        </p>
      </div>

      <form
        className="nl-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.target as HTMLFormElement;
          const email = (
            form.elements.namedItem('email') as HTMLInputElement
          ).value.trim();
          if (!isEmail(email)) {
            setStatus('error');
            setErrorMessage('Please enter a valid email address.');
            return;
          }

          setStatus('loading');
          try {
            const apiUrl = process.env.NEXT_PUBLIC_NEWSLETTER_API_URL;
            if (!apiUrl) {
              throw new Error('Newsletter subscription is not configured');
            }

            const response = await fetch(apiUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email,
                lang: 'en',
              }),
            });

            if (response.ok) {
              setStatus('success');
              form.reset();
            } else {
              // The API explains what went wrong, e.g. an invalid address.
              const data = await response.json().catch(() => null);
              throw new Error(
                data?.error ||
                  'Sorry, there was an error. Please try again later.'
              );
            }
          } catch (error) {
            setStatus('error');
            setErrorMessage(
              error instanceof Error && error.message
                ? error.message
                : 'Sorry, there was an error. Please try again later.'
            );
          }
        }}
      >
        {status === 'success' ? (
          <p className="nl-done">Thanks, you&apos;re subscribed.</p>
        ) : (
          <div className="nl-row">
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              aria-label="Email address"
              autoComplete="email"
              maxLength={254}
              required
              disabled={busy}
            />
            <button
              type="submit"
              className="btn pri lg"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
            </button>
          </div>
        )}
        {status !== 'success' && (
          <label className="nl-consent">
            <input type="checkbox" required disabled={busy} />
            <span>
              I agree to the <a href="/privacy">privacy policy</a>
            </span>
          </label>
        )}
        {status === 'error' && <p className="nl-error">{errorMessage}</p>}
      </form>
    </section>
  );
}
