import Homepage from '../components/homepage';
import HomepageExtras from '../components/homepage-extras';
import { getCourses, type Course } from '../lib/api';

export const instant = false;

export default async function Home() {
  let courses: Course[] = []; try { courses = await getCourses(); } catch { courses = []; }
  /* return (
    <main><section className="hero"><div className="hero-copy"><p className="eyebrow">A SMALLER, SMARTER CLASSROOM</p><h1>Learn things<br/><em>worth knowing.</em></h1><p className="lede">Focused courses for curious people. Less noise, more momentum—and skills that make a difference.</p><div className="hero-actions"><Link className="button button-dark button-large" href="/courses">Explore the catalog <span>↗</span></Link><span className="hero-aside">{courses.length || 'A growing'} courses<br/>for your next chapter</span></div></div><div className="hero-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-card"><span>LEARN</span><strong>with<br/><i>intention.</i></strong><small>✦ 01 / 04</small></div><div className="hero-sticker">CURIOUS<br/>BY NATURE</div></div></section><section className="home-intro"><p className="eyebrow">START HERE</p><div><h2>Good learning<br/><em>changes your angle.</em></h2><p>Whether you are starting from scratch or sharpening a craft, LearnHub gives you the structure to keep going.</p></div></section>{courses.length > 0 && <section className="featured"><div className="section-title"><div><p className="eyebrow">THE LATEST</p><h2>Find your next <em>useful</em> skill.</h2></div><Link href="/courses" className="text-link">View all courses ↗</Link></div><div className="course-grid">{courses.slice(0, 3).map((course, index) => <CourseCard key={course.id} course={course} index={index} />)}</div></section>}</main>
  ); */
  return <><Homepage courses={courses} /><HomepageExtras /></>;
  /*
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert h-5 w-[100px]"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the{" "}
            <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/[.08]">
              page.tsx
            </code>{" "}
            file.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert h-[14px] w-4"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={14}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  ); */
}
