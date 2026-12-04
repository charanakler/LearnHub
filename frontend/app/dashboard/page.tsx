"use client";
/* eslint-disable react-hooks/set-state-in-effect */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, getLessonVideoEmbedUrl, getStoredUser, type Course, type LiveClass, type User } from "../../lib/api";
import LessonVideoPlayer from "../../components/lesson-video-player";
type Enrollment = {
  course: Course;
  enrolledAt: string;
  progress: {
    completedLessons: number;
    totalLessons: number;
    percentage: number;
  };
};
export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<Enrollment[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const storedUser = getStoredUser();
    setUser(storedUser);
    if (storedUser?.role === "INSTRUCTOR") {
      router.replace("/teach/manage");
      return;
    }
    if (storedUser?.role === "ADMIN") {
      router.replace("/admin");
      return;
    }
    api<Enrollment[]>("/me/courses")
      .then(setItems)
      .catch((e) => setError(e.message));
    api<LiveClass[]>("/live-classes/me/upcoming")
      .then(setLiveClasses)
      .catch(() => setLiveClasses([]));
  }, [router]);
  return (
    <main className="page-shell dashboard">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">YOUR LEARNING SPACE</p>
          <h1>
            Good to see you, <em>{user?.firstName ?? "learner"}.</em>
          </h1>
          <p className="lede">
            A little progress, made consistently, goes a long way.
          </p>
        </div>
        <Link className="button button-dark" href="/courses">
          Find a new course ↗
        </Link>
      </div>
      <div className="stats-row">
        <div>
          <strong>{items.length}</strong>
          <span>Courses enrolled</span>
        </div>
        <div>
          <strong>0%</strong>
          <span>Average progress</span>
        </div>
        <div>
          <strong>∞</strong>
          <span>Room to grow</span>
        </div>
      </div>
      <div className="section-title">
        <div>
          <p className="eyebrow">IN PROGRESS</p>
          <h2>Keep going.</h2>
        </div>
      </div>
      <section className="live-classes-section">
        <div className="section-title">
          <div>
            <p className="eyebrow">UPCOMING LIVE CLASSES</p>
            <h2>Join your next session.</h2>
          </div>
        </div>
        {liveClasses.length ? (
          <div className="live-class-list">
            {liveClasses.map((liveClass) => (
              <article className="live-class-card" key={liveClass.id}>
                <div>
                  <p className="eyebrow">
                    {liveClass.course?.title ?? "LearnHub course"} · {new Date(liveClass.scheduledAt).toLocaleString()}
                  </p>
                  <h3>{liveClass.title}</h3>
                  {liveClass.description && <p>{liveClass.description}</p>}
                  {liveClass.duration && <span>{liveClass.duration} minutes</span>}
                </div>
                <a className="button button-dark" href={liveClass.meetingUrl} target="_blank" rel="noreferrer">
                  Join class ↗
                </a>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-copy">No upcoming live classes.</p>
        )}
      </section>
      {error ? (
        <div className="empty-state">
          <p>{error}. Log in to see your learning.</p>
        </div>
      ) : items.length ? (
        <div className="dashboard-list">
          {items.map((item) => (
            <article className="dashboard-course" key={item.course.id}>
              <div className="mini-art card-sage">✦</div>
              <div className="dashboard-course-content">
                <h3>
                  <Link href={`/courses/${item.course.id}`}>{item.course.title}</Link>
                </h3>
                <p>{item.course.description}</p>
                <div className="progress-line">
                  <span />
                </div>
                {item.course.lessons?.map((lesson) => {
                  const videoEmbedUrl = getLessonVideoEmbedUrl(
                    lesson.videoUrl,
                    item.course.category?.name,
                    item.course.title,
                  );
                  const isOpen = openLessonId === lesson.id;
                  return (
                    <div className="dashboard-lesson-video" key={lesson.id}>
                      <button
                        type="button"
                        className="dashboard-lesson-toggle"
                        aria-expanded={isOpen}
                        onClick={() => setOpenLessonId(isOpen ? null : lesson.id)}
                      >
                        <span>
                          <span className="eyebrow">LESSON VIDEO</span>
                          <strong>{lesson.title}</strong>
                        </span>
                        <span aria-hidden="true">{isOpen ? "−" : "→"}</span>
                      </button>
                      {isOpen && (
                        <>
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
                          {lesson.description && <p>{lesson.description}</p>}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <Link
                href={`/courses/${item.course.id}`}
                className="dashboard-course-open"
                aria-label={`Open ${item.course.title}`}
              >
                ↗
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>Your next course is waiting.</h2>
          <p>Explore the catalog and start learning something useful.</p>
          <Link className="button button-dark" href="/courses">
            Explore courses
          </Link>
        </div>
      )}
    </main>
  );
}
