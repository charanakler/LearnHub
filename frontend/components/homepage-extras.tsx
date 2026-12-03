import Link from 'next/link';

const instructors = [
  { name: 'Sarah Wilson', role: 'Frontend Engineer', initials: 'SW', color: 'instructor-blue', bio: 'Makes modern web development feel clear, practical, and approachable.' },
  { name: 'Mike Chen', role: 'Product Designer', initials: 'MC', color: 'instructor-purple', bio: 'Helps learners turn thoughtful ideas into useful digital experiences.' },
  { name: 'David Kim', role: 'Cloud Architect', initials: 'DK', color: 'instructor-green', bio: 'Teaches reliable cloud skills through real-world projects and examples.' },
];

export default function HomepageExtras() {
  return <>
    <section className="homepage-about" id="about"><div className="homepage-extra-label">ABOUT LEARNHUB</div><div className="homepage-about-grid"><h2>Learning that moves<br /><em>with you.</em></h2><div><p>LearnHub is a focused learning space for curious people who want practical skills without the noise. Follow clear lessons, learn from people who do the work, and build momentum one useful idea at a time.</p><Link className="text-link" href="/courses">Explore our courses -&gt;</Link></div></div></section>
    <section className="homepage-instructors" id="instructors"><div className="homepage-section-heading"><div><div className="homepage-extra-label">MEET THE INSTRUCTORS</div><h2>Learn from people<br /><em>worth listening to.</em></h2></div><p>Guidance from experienced practitioners who care about your progress.</p></div><div className="instructor-grid">{instructors.map((instructor) => <article className="instructor-card" key={instructor.name}><div className={`instructor-avatar ${instructor.color}`}>{instructor.initials}</div><h3>{instructor.name}</h3><span>{instructor.role}</span><p>{instructor.bio}</p><Link href="/courses" className="text-link">View courses -&gt;</Link></article>)}</div></section>
  </>;
}
