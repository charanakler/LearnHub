import Link from 'next/link';

export default function RolePicker({ role }: { role: 'STUDENT' | 'INSTRUCTOR' }) {
  return <div className="role-picker"><p>Join LearnHub as</p><div><Link className={role === 'STUDENT' ? 'active' : ''} href="/register?role=student">Student</Link><Link className={role === 'INSTRUCTOR' ? 'active' : ''} href="/register?role=instructor">Instructor</Link></div></div>;
}
