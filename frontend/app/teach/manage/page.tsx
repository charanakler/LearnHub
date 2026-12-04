'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type Course } from '../../../lib/api';

export default function TeachingDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { api<Course[]>('/courses/mine').then(setCourses).catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load your courses')); }, []);
  return <main className="page-shell"><section className="dashboard-heading"><div><p className="eyebrow">YOUR TEACHING SPACE</p><h1>Help people learn <em>well.</em></h1><p className="lede">Create courses, keep lessons moving, and see how many learners are joining you.</p></div><Link className="button button-dark" href="/teach/create">Create a course ↗</Link></section>{error ? <div className="empty-state"><h2>Unable to load courses</h2><p>{error}. Please log in again and retry.</p></div> : courses.length ? <section className="teaching-list">{courses.map((course) => <article className="teaching-course" key={course.id}><div><p className="eyebrow">{course.category?.name ?? 'COURSE'} · {course.status ?? 'DRAFT'}</p><h2>{course.title}</h2><p>{course.description}</p></div><div className="teaching-stats"><strong>{course._count?.enrollments ?? 0}</strong><span>students joined</span><strong>{course.lessons?.length ?? 0}</strong><span>lessons</span></div>  <div className="teaching-actions"><Link className="button button-ghost" href={`/teach/courses/${course.id}`}>Manage lessons</Link><Link className="button button-ghost" href={`/teach/courses/${course.id}/live-class`}>Schedule live class</Link><Link className="text-link" href={`/courses/${course.id}`}>View course ↗</Link></div></article>)}</section> : <div className="empty-state"><h2>Your first course starts here.</h2><p>Create a course and add its first lesson to begin teaching.</p><Link className="button button-dark" href="/teach/create">Create a course ↗</Link></div>}</main>;
}
