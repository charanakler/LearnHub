'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { api, type LiveClass } from '../../../../../lib/api';

function ScheduleLiveClassContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState({ title: '', description: '', meetingUrl: '', scheduledAt: '', duration: '60' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage('');
    try { await api<LiveClass>('/live-classes', { method: 'POST', body: JSON.stringify({ ...form, courseId: params.id, duration: Number(form.duration) }) }); router.push(`/teach/courses/${params.id}`); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Unable to schedule live class'); setBusy(false); }
  };
  return <main className="page-shell"><Link className="text-link" href={`/teach/courses/${params.id}`}>← Back to course</Link><section className="course-form live-class-form"><p className="eyebrow">LIVE TEACHING</p><h1>Schedule a live class.</h1><p className="lede">Add your meeting link and invite enrolled students to join at the scheduled time.</p><form onSubmit={submit}><label>Class title<input required value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Mathematics Q&A" /></label><label>Description<textarea rows={3} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="What will students learn?" /></label><label>Meeting link<input required type="url" value={form.meetingUrl} onChange={(event) => update('meetingUrl', event.target.value)} placeholder="https://meet.google.com/..." /></label><div className="live-class-form-row"><label>Date and time<input required type="datetime-local" value={form.scheduledAt} onChange={(event) => update('scheduledAt', event.target.value)} /></label><label>Duration (minutes)<input required type="number" min="1" value={form.duration} onChange={(event) => update('duration', event.target.value)} /></label></div>{message && <p className="form-error">{message}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Scheduling...' : 'Schedule live class ↗'}</button></form></section></main>;
}

export default function ScheduleLiveClassPage() {
  return (
    <Suspense
      fallback={
        <main className="empty-state page-shell">
          <h2>Loading live-class scheduler…</h2>
        </main>
      }
    >
      <ScheduleLiveClassContent />
    </Suspense>
  );
}
