const questions = [
  ['What is LearnHub?', 'LearnHub is an online learning platform with focused courses created to help you build practical skills at your own pace.'],
  ['How do I enroll in a course?', 'Open the Courses page, choose a course that interests you, and select Enroll. Your enrolled courses will appear in My learning.'],
  ['Can I learn on mobile?', 'Yes. LearnHub is responsive and works on phones, tablets, laptops, and desktop computers.'],
  ['Do courses include certificates?', 'Published courses can include completion recognition. Your progress and completed learning are available from your student dashboard.'],
  ['Can I become an instructor?', 'Yes. Instructors can create courses, add lessons, publish their work, and monitor how many students have joined.'],
  ['How do I get help?', 'You can use the account area to manage your learning, or contact the LearnHub team with your question and course details.'],
];

export default function FaqPage() {
  return <main className="faq-page"><section className="faq-hero"><p className="eyebrow">HELP CENTER</p><h1>Questions are a<br /><em>good place to start.</em></h1><p>Find clear answers about courses, accounts, learning progress, and teaching on LearnHub.</p></section><section className="faq-content"><div className="faq-heading"><p className="eyebrow">FREQUENTLY ASKED QUESTIONS</p><h2>How can we help?</h2></div><div className="faq-list">{questions.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section></main>;
}
