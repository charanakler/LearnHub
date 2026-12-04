'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getInstructors, type Instructor } from '../../lib/api';

/* Demo content was replaced with instructors loaded from the database. */
const colors = ['instructor-blue', 'instructor-purple', 'instructor-green'];

function initials(instructor: Instructor) {
  return `${instructor.firstName[0] ?? ''}${instructor.lastName[0] ?? ''}`.toUpperCase();
}

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getInstructors()
      .then(setInstructors)
      .catch((requestError) => setError(requestError.message || 'Unable to load instructors'))
      .finally(() => setLoading(false));
  }, []);

  return <main className="instructors-page">
    <section className="instructors-hero"><p className="eyebrow">LEARN FROM PRACTITIONERS</p><h1>Meet the people<br /><em>behind the lessons.</em></h1><p>Learn directly from experienced professionals who turn their knowledge into focused, useful courses.</p></section>
    <section className="instructors-directory"><div className="directory-heading"><div><p className="eyebrow">OUR INSTRUCTORS</p><h2>Find your next guide.</h2></div><span>{loading ? 'Loading...' : `${instructors.length} instructors`}</span></div>
      {error && <p className="form-error">{error}</p>}
      {!loading && !error && instructors.length === 0 && <div className="empty-state"><h3>No instructors available yet</h3><p>Active instructors will appear here.</p></div>}
      <div className="instructor-directory-grid">{instructors.map((instructor, index) => <article className="directory-card" key={instructor.id}><div className={`instructor-avatar ${colors[index % colors.length]}`}>{initials(instructor)}</div><h3>{instructor.firstName} {instructor.lastName}</h3><strong>LearnHub Instructor</strong><p>Learn practical skills from {instructor.firstName}, with focused lessons and real-world courses.</p><div className="instructor-meta"><span>{instructor.totalCourses} courses</span><span>{instructor.totalStudents} students</span></div><Link className="button button-outline" href={`/courses?instructorId=${instructor.id}`}>View courses</Link></article>)}</div>
    </section>
  </main>;
}
