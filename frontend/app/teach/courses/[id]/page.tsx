'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { api, type Course, type Lesson } from '../../../../lib/api';

function ManageLessonsContent() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null); const [lessons, setLessons] = useState<Lesson[]>([]); const [title, setTitle] = useState(''); const [description, setDescription] = useState(''); const [content, setContent] = useState(''); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  useEffect(() => { api<Course[]>('/courses/mine').then((items) => setCourse(items.find((item) => item.id === id) ?? null)).catch((cause) => setMessage(cause instanceof Error ? cause.message : 'Unable to load course')); api<Lesson[]>(`/lessons/course/${id}`).then(setLessons).catch(() => undefined); }, [id]);
  const addLesson = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); setMessage(''); try { const lesson = await api<Lesson>('/lessons', { method: 'POST', body: JSON.stringify({ courseId: id, title, description, content, order: lessons.length + 1 }) }); setLessons((current) => [...current, lesson]); setTitle(''); setDescription(''); setContent(''); setMessage('Lesson added.'); } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Unable to add lesson'); } finally { setBusy(false); } };
  return <main className="page-shell"><Link className="text-link" href="/teach/manage">← Back to teaching space</Link><div className="catalog-heading"><div><p className="eyebrow">MANAGE LESSONS</p><h1>{course?.title ?? 'Your course'}</h1><p className="lede">{course?.description ?? 'Add lessons and shape the learning path.'}</p></div><div className="heading-note"><strong>{course?._count?.enrollments ?? 0}</strong><p>students<br/>joined</p></div></div><section className="lesson-manager"><div><p className="eyebrow">LESSON PLAN</p>{lessons.length ? <div className="lesson-list">{lessons.map((lesson, index) => <div className="lesson-row" key={lesson.id}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{lesson.title}</h3><p>{lesson.description || 'Focused lesson'}</p></div></div>)}</div> : <p className="empty-copy">No lessons yet.</p>}</div><form className="course-form" onSubmit={addLesson}><div className="form-section"><p className="eyebrow">ADD A LESSON</p><label>Lesson title<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label><label>Short description<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} /></label><label>Lesson content<textarea required rows={6} value={content} onChange={(event) => setContent(event.target.value)} /></label></div>{message && <p className="form-error success-message">{message}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Adding…' : 'Add lesson ↗'}</button></form></section></main>;
}

export default function ManageLessonsPage() { return <Suspense fallback={<main className="empty-state page-shell"><h2>Loading course…</h2></main>}><ManageLessonsContent /></Suspense>; }
