const reviews = [
  { name: 'Priya Sharma', role: 'Web development learner', initials: 'PS', color: 'review-blue', quote: 'LearnHub helped me stop jumping between tutorials. The lessons are focused, practical, and easy to follow.', rating: '5.0' },
  { name: 'Arjun Mehta', role: 'Product design learner', initials: 'AM', color: 'review-purple', quote: 'The course structure is excellent. I could learn after work and immediately apply the ideas to my portfolio.', rating: '4.9' },
  { name: 'Emily Carter', role: 'Career switcher', initials: 'EC', color: 'review-green', quote: 'I finally found a learning platform that feels calm and useful. Every lesson gave me a clear next step.', rating: '5.0' },
  { name: 'Rahul Verma', role: 'Cloud engineering learner', initials: 'RV', color: 'review-orange', quote: 'The instructor explanations are clear without being overwhelming. I recommend LearnHub to anyone starting out.', rating: '4.8' },
];

export default function ReviewsPage() {
  return <main className="reviews-page"><section className="reviews-hero"><p className="eyebrow">LEARNER STORIES</p><h1>Good learning<br /><em>speaks for itself.</em></h1><p>See how learners are building confidence, changing direction, and making progress with LearnHub.</p></section><section className="reviews-content"><div className="reviews-summary"><strong>4.9</strong><span className="review-stars">★★★★★</span><p>Average learner rating<br />from our community</p></div><div className="review-grid">{reviews.map((review) => <article className="review-card" key={review.name}><div className={`review-avatar ${review.color}`}>{review.initials}</div><div className="review-card-top"><div><h2>{review.name}</h2><span>{review.role}</span></div><strong>{review.rating}</strong></div><div className="review-stars">★★★★★</div><p>“{review.quote}”</p></article>)}</div></section></main>;
}
