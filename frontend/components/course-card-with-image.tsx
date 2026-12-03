import Link from 'next/link';
import type { Course } from '../lib/api';

const palettes = ['card-coral', 'card-lilac', 'card-sage', 'card-sand'];

export default function CourseCardWithImage({ course, index = 0 }: { course: Course; index?: number }) {
  const artStyle = course.thumbnail
    ? { backgroundImage: `linear-gradient(145deg, rgba(18,37,64,.08), rgba(18,37,64,.48)), url(${course.thumbnail})` }
    : undefined;

  return <Link href={`/courses/${course.id}`} className="course-card">
    <div className={`course-art ${palettes[index % palettes.length]} ${course.thumbnail ? 'course-art-image' : ''}`} style={artStyle}>
      <span className="art-label">{course.category?.name ?? 'LEARNHUB'}</span>
      {!course.thumbnail && <span className="art-shape">✦</span>}
    </div>
    <div className="course-copy"><div className="eyebrow">{course.category?.name ?? 'Featured course'}</div><h3>{course.title}</h3><p>{course.description}</p><div className="course-meta"><span>{course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'LearnHub instructor'}</span><strong>{course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}</strong></div></div>
  </Link>;
}
