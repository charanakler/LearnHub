'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { api, API_URL, uploadFile, type Course, type Lesson, type LiveClass } from '../../../../lib/api';
import LessonVideoPlayer from '../../../../components/lesson-video-player';

function ManageLessonsContent() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [videoUploadBusy, setVideoUploadBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api<Course[]>('/courses/mine')
      .then((items) => setCourse(items.find((item) => item.id === id) ?? null))
      .catch((cause) => setMessage(cause instanceof Error ? cause.message : 'Unable to load course'));
    api<Lesson[]>(`/lessons/course/${id}`).then(setLessons).catch(() => undefined);
    api<LiveClass[]>(`/live-classes/course/${id}`).then(setLiveClasses).catch(() => setLiveClasses([]));
  }, [id]);

  const uploadLessonVideo = async (file?: File) => {
    if (!file) return;
    setVideoUploadBusy(true);
    setMessage('');
    try {
      const uploaded = await uploadFile<{ path: string; mimeType: string }>(file);
      if (!uploaded.mimeType.startsWith('video/')) {
        throw new Error('Choose a video file.');
      }
      setVideoUrl(`${API_URL}${uploaded.path}`);
      setMessage('Video uploaded and ready to attach to this lesson.');
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to upload lesson video');
    } finally {
      setVideoUploadBusy(false);
    }
  };

  const addLesson = async (event: React.FormEvent) => {
    event.preventDefault();
    if (videoUploadBusy) return;
    setBusy(true);
    setMessage('');
    try {
      const lesson = await api<Lesson>('/lessons', {
        method: 'POST',
        body: JSON.stringify({ courseId: id, title, description, content, videoUrl: videoUrl || undefined, order: lessons.length + 1 }),
      });
      setLessons((current) => [...current, lesson]);
      setTitle('');
      setDescription('');
      setContent('');
      setVideoUrl('');
      setMessage('Lesson added.');
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to add lesson');
    } finally {
      setBusy(false);
    }
  };

  const removeLiveClass = async (liveClassId: string) => {
    setBusy(true);
    setMessage('');
    try {
      await api(`/live-classes/${liveClassId}`, { method: 'DELETE' });
      setLiveClasses((current) => current.filter((item) => item.id !== liveClassId));
      setMessage('Live class cancelled.');
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to cancel live class');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <Link className="text-link" href="/teach/manage">← Back to teaching space</Link>
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">MANAGE LESSONS</p>
          <h1>{course?.title ?? 'Your course'}</h1>
          <p className="lede">{course?.description ?? 'Add lessons and shape the learning path.'}</p>
        </div>
        <div className="heading-note">
          <strong>{course?._count?.enrollments ?? 0}</strong>
          <p>students<br />joined</p>
        </div>
      </div>

      <section className="lesson-manager">
        <div>
          <p className="eyebrow">LESSON PLAN</p>
          {lessons.length ? (
            <div className="lesson-list">
              {lessons.map((lesson, index) => (
                <div className="lesson-row" key={lesson.id}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{lesson.title}</h3>
                    <p>{lesson.description || 'Focused lesson'}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="empty-copy">No lessons yet.</p>}

          <div className="live-classes-section">
            <div className="live-classes-heading">
              <div>
                <p className="eyebrow">LIVE CLASSES</p>
                <h2>Scheduled sessions</h2>
              </div>
              <Link className="button button-ghost" href={`/teach/courses/${id}/live-class`}>
                Schedule live class
              </Link>
            </div>
            {liveClasses.length ? (
              <div className="live-class-list">
                {liveClasses.map((liveClass) => (
                  <article className="live-class-card" key={liveClass.id}>
                    <div>
                      <p className="eyebrow">{new Date(liveClass.scheduledAt).toLocaleString()}</p>
                      <h3>{liveClass.title}</h3>
                      {liveClass.description && <p>{liveClass.description}</p>}
                      {liveClass.duration && <span>{liveClass.duration} minutes</span>}
                    </div>
                    <button
                      type="button"
                      className="text-link live-class-delete"
                      onClick={() => removeLiveClass(liveClass.id)}
                      disabled={busy}
                    >
                      Cancel
                    </button>
                  </article>
                ))}
              </div>
            ) : <p className="empty-copy">No live classes scheduled.</p>}
          </div>
        </div>

        <form className="course-form" onSubmit={addLesson}>
          <div className="form-section">
            <p className="eyebrow">ADD A LESSON</p>
            <label>Lesson title<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
            <label>Short description<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
            <label>Lesson content<textarea required rows={6} value={content} onChange={(event) => setContent(event.target.value)} /></label>
            <label>
              Lesson video (optional)
              <input
                type="file"
                accept="video/*"
                onChange={(event) => uploadLessonVideo(event.target.files?.[0])}
              />
            </label>
            {videoUploadBusy && <p className="field-hint">Uploading video...</p>}
            {videoUrl && <LessonVideoPlayer videoUrl={videoUrl} title={`${title} preview`} />}
          </div>
          {message && <p className="form-error success-message">{message}</p>}
          <button className="button button-dark" disabled={busy || videoUploadBusy}>{busy ? 'Adding…' : 'Add lesson ↗'}</button>
        </form>
      </section>
    </main>
  );
}

export default function ManageLessonsPage() {
  return (
    <Suspense fallback={<main className="empty-state page-shell"><h2>Loading course…</h2></main>}>
      <ManageLessonsContent />
    </Suspense>
  );
}
