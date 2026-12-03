import RegisterForm from '../../components/register-form';
import RolePicker from '../../components/role-picker';

export const instant = false;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) { const role = (await searchParams).role === 'instructor' ? 'INSTRUCTOR' : 'STUDENT'; return <main className="auth-page"><div className="auth-intro"><p className="eyebrow">YOUR NEXT CHAPTER</p><h1>Start with<br/><em>curiosity.</em></h1><p>Join a learning space built around useful ideas, thoughtful practice, and steady progress.</p></div><div className="auth-panel"><h2>{role === 'INSTRUCTOR' ? 'Teach on LearnHub' : 'Create account'}</h2><p>{role === 'INSTRUCTOR' ? 'Share useful ideas with curious learners.' : 'It only takes a minute to begin.'}</p><RolePicker role={role} /><RegisterForm role={role} /></div></main>; }
