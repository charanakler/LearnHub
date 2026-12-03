"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  api,
  getCourses,
  getToken,
  type Course,
  type Lesson,
} from "../../../lib/api";

function CourseDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrolled, setEnrolled] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    getCourses()
      .then((items) => setCourse(items.find((item) => item.id === id) ?? null))
      .catch(() => setMessage("Unable to load this course"));
    api<Lesson[]>(`/lessons/course/${id}`)
      .then(setLessons)
      .catch(() => undefined);
    if (getToken()) {
      api<{ course: Course }[]>("/me/courses")
        .then((items) =>
          setEnrolled(items.some((item) => item.course.id === id)),
        )
        .catch(() => setEnrolled(false));
    }
  }, [id]);
  if (!course)
    return (
      <main className="empty-state page-shell">
        <h2>{message || "Loading course…"}</h2>
        <Link href="/courses" className="text-link">
          Back to catalog
        </Link>
      </main>
    );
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
            {lessons.map((lesson, index) => (
              <div className="lesson-row" key={lesson.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{lesson.title}</h3>
                  <p>
                    {lesson.description ??
                      "A focused lesson designed to help you practice."}
                  </p>
                </div>
                <b>→</b>
              </div>
            ))}
          </div>
        </section>
        {enrolled && (
          <aside className="enroll-card">
            <p className="eyebrow">YOUR COURSE</p>
            <strong>Already enrolled</strong>
            <p>This course is available in your student dashboard.</p>
            <Link className="button button-dark button-large" href="/dashboard">
              Open my learning <span>â†—</span>
            </Link>
          </aside>
        )}
        {!enrolled && (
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
