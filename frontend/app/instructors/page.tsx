import Link from 'next/link';

const instructors = [
  { name: 'Sarah Wilson', role: 'Frontend Engineer', initials: 'SW', color: 'instructor-blue', courses: '3 courses', students: '2.4k students', bio: 'Sarah teaches modern frontend development with clear explanations and practical projects.' },
  { name: 'Mike Chen', role: 'Product Designer', initials: 'MC', color: 'instructor-purple', courses: '4 courses', students: '1.8k students', bio: 'Mike helps learners build thoughtful interfaces, strong design systems, and better products.' },
  { name: 'David Kim', role: 'Cloud Architect', initials: 'DK', color: 'instructor-green', courses: '5 courses', students: '3.1k students', bio: 'David makes cloud architecture approachable through real-world systems and guided practice.' },
];

export default function InstructorsPage() {
  return <main className="instructors-page"><section className="instructors-hero"><p className="eyebrow">LEARN FROM PRACTITIONERS</p><h1>Meet the people<br /><em>behind the lessons.</em></h1><p>Learn directly from experienced professionals who turn their knowledge into focused, useful courses.</p></section><section className="instructors-directory"><div className="directory-heading"><div><p className="eyebrow">OUR INSTRUCTORS</p><h2>Find your next guide.</h2></div><span>{instructors.length} instructors</span></div><div className="instructor-directory-grid">{instructors.map((instructor) => <article className="directory-card" key={instructor.name}><div className={`instructor-avatar ${instructor.color}`}>{instructor.initials}</div><h3>{instructor.name}</h3><strong>{instructor.role}</strong><p>{instructor.bio}</p><div className="instructor-meta"><span>{instructor.courses}</span><span>{instructor.students}</span></div><Link className="button button-outline" href="/courses">View courses</Link></article>)}</div></section></main>;
}
