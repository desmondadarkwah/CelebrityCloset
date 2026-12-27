'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import { getNewsletterSummary, adminUnsubscribe, downloadSubscribersCsv, type NewsletterSummary } from '@/lib/newsletter';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminNewsletterPage() {
  const [data, setData] = useState<NewsletterSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const load = useCallback(() => {
    getNewsletterSummary().then(setData).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string, email: string) => {
    if (!window.confirm(`Unsubscribe ${email}?`)) return;
    setBusyId(id);
    try {
      await adminUnsubscribe(id);
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      await downloadSubscribersCsv();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Newsletter</h1>
          <p className="mt-1 text-sm text-muted">People who signed up in the footer. Download the list to send campaigns from Resend, Mailchimp or similar.</p>
        </div>
        <button type="button" onClick={download} disabled={downloading || !data?.subscribed} className="flex items-center gap-2 bg-accent px-5 py-2 text-sm text-white disabled:opacity-50">
          <Download size={16} /> {downloading ? 'Preparing…' : 'Download CSV'}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 flex items-start justify-between gap-4 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss"><X size={14} /></button>
        </p>
      )}

      {!data && !error && <div className="mt-6 h-40 animate-pulse bg-line" />}

      {data && (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="border border-line bg-surface p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-muted">Subscribed</p>
              <p className="mt-2 font-display text-4xl">{data.subscribed}</p>
            </div>
            <div className="border border-line bg-surface p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-muted">Unsubscribed</p>
              <p className="mt-2 font-display text-4xl text-muted">{data.unsubscribed}</p>
            </div>
          </div>

          <h2 className="mt-10 text-xs uppercase tracking-[0.15em] text-muted">Latest sign-ups</h2>
          {data.recent.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No subscribers yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line border border-line bg-surface text-sm">
              {data.recent.map((s) => (
                <li key={s._id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <span className="min-w-48 flex-1">{s.email}</span>
                  <span className="text-xs text-muted">{s.source}</span>
                  <span className="w-28 text-xs text-muted">{dateFmt.format(new Date(s.subscribedAt))}</span>
                  <a
                    href={`/newsletter/unsubscribe?token=${s.unsubscribeToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Their personal unsubscribe link"
                    className="text-muted hover:text-ink"
                  >
                    <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={() => remove(s._id, s.email)}
                    disabled={busyId === s._id}
                    className="border border-line px-3 py-1 text-xs hover:border-sale hover:text-sale disabled:opacity-50"
                  >
                    Unsubscribe
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}