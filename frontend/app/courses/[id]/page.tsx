"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import LessonVideoPlayer from "../../../components/lesson-video-player";
import {
  api,
  getLessonVideoEmbedUrl,
  getCourses,
  getToken,
  getStoredUser,
  type Course,
  type Lesson,
  type LiveClass,
} from "../../../lib/api";

function CourseDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [liveClassesError, setLiveClassesError] = useState("");
  const [enrolled, setEnrolled] = useState(false);
  const [viewer] = useState<ReturnType<typeof getStoredUser>>(getStoredUser);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    getCourses()
      .then((items) => {
        const matchedCourse = items.find((item) => item.id === id) ?? null;
        setCourse(matchedCourse);
        if (
          getToken() &&
          matchedCourse &&
          !matchedCourse.isDemo &&
          viewer?.id === matchedCourse.instructor?.id
        ) {
          api<LiveClass[]>(`/live-classes/course/${id}`)
            .then(setLiveClasses)
            .catch((cause) =>
              setLiveClassesError(
                cause instanceof Error ? cause.message : "Unable to load live classes",
              ),
            );
        }
      })
      .catch(() => setMessage("Unable to load this course"));
    api<Lesson[]>(`/lessons/course/${id}`)
      .then(setLessons)
      .catch(() => undefined);
    if (getToken()) {
      api<{ course: Course }[]>("/me/courses")
        .then((items) => {
          const isEnrolled = items.some((item) => item.course.id === id);
          setEnrolled(isEnrolled);
          if (isEnrolled) {
            api<LiveClass[]>(`/live-classes/course/${id}`)
              .then(setLiveClasses)
              .catch((cause) =>
                setLiveClassesError(
                  cause instanceof Error ? cause.message : "Unable to load live classes",
                ),
              );
          }
        })
        .catch(() => setEnrolled(false));
    }
  }, [id, viewer?.id]);
  if (!course)
    return (
      <main className="empty-state page-shell">
        <h2>{message || "Loading course…"}</h2>
        <Link href="/courses" className="text-link">
          Back to catalog
        </Link>
      </main>
    );
  const isCourseOwner = Boolean(viewer && viewer.id === course.instructor?.id);
  const enroll = async () => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      if (course.price === 0) {
        await api(`/courses/${course.id}/enroll`, { method: "POST" });
        setMessage("You are enrolled. Your course is ready.");
      } else {
        const payment = await api<{ id: string }>(
          `/payments/dummy/courses/${course.id}`,
          { method: "POST" },
        );
        await api(`/payments/dummy/${payment.id}/confirm`, { method: "POST" });
        setMessage("Dummy payment confirmed. You are enrolled.");
      }
      setEnrolled(true);
      const scheduledClasses = await api<LiveClass[]>(
        `/live-classes/course/${course.id}`,
      );
      setLiveClasses(scheduledClasses);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to enroll");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="course-detail page-shell">
      <div className="detail-top">
        <div>
          <p className="eyebrow">
            {course.category?.name ?? "LEARNHUB COURSE"}
          </p>
          <h1>{course.title}</h1>
          <p className="detail-description">{course.description}</p>
          <p className="instructor">
            Taught by{" "}
            {course.instructor
              ? `${course.instructor.firstName} ${course.instructor.lastName}`
              : "a LearnHub instructor"}
          </p>
        </div>
        <div className="detail-art card-lilac">
          <span>LEARN</span>
          <strong>✦</strong>
        </div>
      </div>
      <div className="detail-body">
        <section>
          <div className="section-title">
            <div>
              <p className="eyebrow">WHAT YOU&apos;LL LEARN</p>
              <h2>{lessons.length} lessons to get you moving.</h2>
            </div>
          </div>
          <div className="lesson-list">
            {lessons.map((lesson, index) => {
              const videoEmbedUrl = getLessonVideoEmbedUrl(
                lesson.videoUrl,
                course.category?.name,
                course.title,
              );
              const isOpen = openLessonId === lesson.id;
              return (
                <div className="lesson-row" key={lesson.id}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <button
                    className="lesson-row-toggle"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenLessonId(isOpen ? null : lesson.id)
                    }
                  >
                    <h3>{lesson.title}</h3>
                    <p>
                      {lesson.description ??
                        "A focused lesson designed to help you practice."}
                    </p>
                  </button>
                  <button
                    className="lesson-row-expand"
                    type="button"
                    aria-label={`${isOpen ? "Close" : "Open"} ${lesson.title}`}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenLessonId(isOpen ? null : lesson.id)
                    }
                  >
                    <b aria-hidden="true">{isOpen ? "−" : "→"}</b>
                  </button>
                  {isOpen && (
                    <div className="lesson-expanded">
                      {videoEmbedUrl ? (
                      <div className="lesson-video-frame">
                        <iframe
                          src={videoEmbedUrl}
                          title={`${lesson.title} video`}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                      ) : lesson.videoUrl ? (
                        <LessonVideoPlayer
                          videoUrl={lesson.videoUrl}
                          title={`${lesson.title} video`}
                        />
                      ) : (
                        <p className="empty-copy">No video is available for this lesson yet.</p>
                      )}
                      {lesson.content && (
                        <p className="lesson-content">{lesson.content}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <section className="live-classes-section">
            <div className="section-title">
              <div>
                <p className="eyebrow">LIVE CLASSES</p>
                <h2>Learn together.</h2>
              </div>
            </div>
            {enrolled || isCourseOwner ? (
              liveClassesError ? (
                <p className="form-error">{liveClassesError}</p>
              ) : liveClasses.length ? (
                <div className="live-class-list">
                  {liveClasses.map((liveClass) => (
                    <article className="live-class-card" key={liveClass.id}>
                      <div>
                        <p className="eyebrow">
                          {new Date(liveClass.scheduledAt).toLocaleString()}
                        </p>
                        <h3>{liveClass.title}</h3>
                        {liveClass.description && <p>{liveClass.description}</p>}
                        {liveClass.duration && <span>{liveClass.duration} minutes</span>}
                      </div>
                      {isCourseOwner ? null : (
                        <a className="button button-dark" href={liveClass.meetingUrl} target="_blank" rel="noreferrer">
                          Join class ↗
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="empty-copy">No live classes have been scheduled yet.</p>
              )
            ) : getToken() ? (
              <p className="empty-copy">Enroll in this course to view its live classes.</p>
            ) : (
              <p className="empty-copy">
                <Link className="text-link" href="/login">Sign in</Link> and enroll in this course to view its live classes.
              </p>
            )}
          </section>
        </section>
        {isCourseOwner ? (
          <aside className="enroll-card">
            <p className="eyebrow">YOUR COURSE</p>
            <strong>Course owner</strong>
            <p>
              This is your course. Students can purchase it from the catalog.
            </p>
            <Link
              className="button button-dark button-large"
              href={`/teach/courses/${course.id}`}
            >
              Manage lessons <span>â†—</span>
            </Link>
          </aside>
        ) : enrolled ? (
          <aside className="enroll-card">
            <p className="eyebrow">YOUR COURSE</p>
            <strong>Already enrolled</strong>
            <p>This course is available in your student dashboard.</p>
            <Link className="button button-dark button-large" href="/dashboard">
              Open my learning <span>â†—</span>
            </Link>
          </aside>
        ) : null}
        {!isCourseOwner && !enrolled && (
          <aside className="enroll-card">
            <p className="eyebrow">READY WHEN YOU ARE</p>
            <strong>
              {course.price === 0
                ? "Free"
                : `₹${course.price.toLocaleString()}`}
            </strong>
            <p>
              Learn at your pace with lifetime access to the course material.
            </p>
            <button
              className="button button-dark button-large"
              onClick={enroll}
              disabled={busy}
            >
              {busy
                ? "Processing…"
                : course.price === 0
                  ? "Enroll for free"
                  : "Try dummy checkout"}{" "}
              <span>↗</span>
            </button>
            {message && <p className="form-error success-message">{message}</p>}
          </aside>
        )}
      </div>
    </main>
  );
}
export default function CourseDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="empty-state page-shell">
          <h2>Loading course…</h2>
        </main>
      }
    >
      <CourseDetailContent />
    </Suspense>
  );
}
