import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const catalog = [
  {
    category: {
      name: 'Web Development',
      description: 'Build useful, accessible experiences for the web.',
    },
    title: 'Modern Web Foundations',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85',
    description: 'A practical introduction to HTML, CSS, and JavaScript for building confident web projects.',
    price: 0,
    lessons: [
      ['How the web works', 'Understand browsers, servers, URLs, and the request-response cycle.'],
      ['Semantic HTML', 'Structure pages with meaningful elements that work for everyone.'],
      ['CSS layout essentials', 'Use flexbox, grid, and responsive rules to create resilient layouts.'],
      ['Your first interactive page', 'Bring the pieces together with a small JavaScript-powered project.'],
    ],
  },
  {
    category: {
      name: 'Web Development',
      description: 'Build useful, accessible experiences for the web.',
    },
    title: 'React for Real Interfaces',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=85',
    description: 'Learn the component patterns, state, and composition techniques behind maintainable React apps.',
    price: 999,
    lessons: [
      ['Think in components', 'Break an interface into reusable pieces with clear responsibilities.'],
      ['Props and composition', 'Pass data cleanly and compose flexible components.'],
      ['State and events', 'Make interfaces respond to user actions without losing clarity.'],
      ['Build a small dashboard', 'Combine the fundamentals in a useful responsive project.'],
    ],
  },
  {
    category: {
      name: 'Web Development',
      description: 'Build useful, accessible experiences for the web.',
    },
    title: 'APIs and Backend Basics',
    thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85',
    description: 'Understand how frontends talk to reliable backend services and databases.',
    price: 1199,
    lessons: [
      ['Requests and responses', 'Read API contracts and understand the flow of data.'],
      ['Design a useful endpoint', 'Shape predictable routes and validation for a small feature.'],
      ['Store data safely', 'Connect a service to a database with sensible models.'],
      ['Handle errors and auth', 'Make a backend easier to trust, debug, and extend.'],
    ],
  },
  {
    category: {
      name: 'Design',
      description: 'Make thoughtful visual and product decisions.',
    },
    title: 'Design Thinking in Practice',
    thumbnail: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=85',
    description: 'Learn a clear, repeatable process for turning messy problems into useful product ideas.',
    price: 799,
    lessons: [
      ['Start with the real problem', 'Frame a challenge around people and outcomes instead of assumptions.'],
      ['Observe and listen', 'Gather useful signals through interviews, observation, and lightweight research.'],
      ['Generate better directions', 'Use constraints and divergent thinking to create stronger options.'],
      ['Prototype and learn', 'Test an idea quickly, learn from feedback, and improve the next version.'],
    ],
  },
  {
    category: {
      name: 'Design',
      description: 'Make thoughtful visual and product decisions.',
    },
    title: 'Visual Design Fundamentals',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=85',
    description: 'Use hierarchy, spacing, color, and typography to make digital products easier to understand.',
    price: 699,
    lessons: [
      ['See hierarchy', 'Guide attention with scale, contrast, and position.'],
      ['Build a spacing system', 'Create rhythm and consistency with a small set of reusable values.'],
      ['Choose type with purpose', 'Pair and size type so content feels clear and intentional.'],
      ['Critique and improve', 'Use a practical review process to strengthen a visual direction.'],
    ],
  },
  {
    category: {
      name: 'Design',
      description: 'Make thoughtful visual and product decisions.',
    },
    title: 'User Research Essentials',
    thumbnail: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85',
    description: 'Ask better questions and turn real user signals into confident product decisions.',
    price: 599,
    lessons: [
      ['Write a research question', 'Focus your study on a decision you actually need to make.'],
      ['Plan a useful interview', 'Prepare prompts that invite stories instead of leading answers.'],
      ['Find patterns in notes', 'Move from observations to themes without jumping to conclusions.'],
      ['Share the insight', 'Tell a concise story that helps a team act on what you learned.'],
    ],
  },
  {
    category: {
      name: 'Productivity',
      description: 'Create sustainable systems for focused work.',
    },
    title: 'The Focused Work Habit',
    thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=85',
    description: 'Build a calmer work rhythm with simple systems for planning, focus, and reflection.',
    price: 499,
    lessons: [
      ['Choose what matters', 'Turn a long task list into a short set of meaningful priorities.'],
      ['Design your focus block', 'Set up an environment and routine that make deep work easier to start.'],
      ['Work with your energy', 'Match demanding tasks to your best hours and protect recovery time.'],
      ['Review and refine', 'Use a weekly reset to keep your system useful as life changes.'],
    ],
  },
  {
    category: {
      name: 'Quantitative Aptitude',
      description: 'Build speed and accuracy with practical quantitative problem-solving.',
    },
    title: 'Quantitative Aptitude: Percentages',
    thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=85',
    description: 'Practice percentage questions commonly used in aptitude tests, with a worked example and a short video lesson.',
    price: 0,
    lessons: [
      [
        'Solving percentage problems',
        'Learn how to find a percentage of a quantity and apply the method to discounts.',
        'https://www.youtube.com/watch?v=d1oNF88SAgg',
        'Worked example: A jacket costs ₹1,500 and is discounted by 20%. Convert 20% to 0.20, then calculate 1,500 × 0.20 = ₹300 discount. Subtract the discount from the original price: ₹1,500 − ₹300 = ₹1,200 sale price. Try the same steps with a 15% discount on ₹2,000.',
      ],
    ],
  },
  {
    category: {
      name: 'Productivity',
      description: 'Create sustainable systems for focused work.',
    },
    title: 'Clear Writing at Work',
    thumbnail: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1200&q=85',
    description: 'Turn complicated thoughts into clear updates, proposals, and decisions people can act on.',
    price: 399,
    lessons: [
      ['Lead with the point', 'Give readers the context they need without burying the decision.'],
      ['Make sentences lighter', 'Remove friction with direct language and useful structure.'],
      ['Write better updates', 'Share progress, risks, and next steps in a format teams trust.'],
      ['Edit for action', 'Finish every message with a clear reader takeaway.'],
    ],
  },
  {
    category: {
      name: 'Productivity',
      description: 'Create sustainable systems for focused work.',
    },
    title: 'Plan Your Week with Intention',
    thumbnail: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1200&q=85',
    description: 'Build a flexible weekly planning ritual that protects priorities without overloading your calendar.',
    price: 299,
    lessons: [
      ['Start from outcomes', 'Choose the few results that would make the week worthwhile.'],
      ['Shape the calendar', 'Give important work a realistic place to happen.'],
      ['Leave room for reality', 'Plan buffers so unexpected work does not derail everything.'],
      ['Close the loop', 'Reflect on what worked and carry the learning forward.'],
    ],
  },
];

async function main() {
  const password = await bcrypt.hash('learnhub-demo-password', 12);
  const instructor = await prisma.user.upsert({
    where: { email: 'maya.rao@learnhub.local' },
    update: { firstName: 'Maya', lastName: 'Rao', role: 'INSTRUCTOR', isActive: true },
    create: {
      firstName: 'Maya',
      lastName: 'Rao',
      email: 'maya.rao@learnhub.local',
      password,
      role: 'INSTRUCTOR',
    },
  });

  for (const item of catalog) {
    const category = await prisma.category.upsert({
      where: { name: item.category.name },
      update: { description: item.category.description },
      create: item.category,
    });

    const existingCourse = await prisma.course.findFirst({
      where: { title: item.title, instructorId: instructor.id },
    });
    const course = existingCourse
      ? await prisma.course.update({
          where: { id: existingCourse.id },
          data: {
            description: item.description,
            thumbnail: item.thumbnail,
            price: item.price,
            categoryId: category.id,
            status: 'PUBLISHED',
          },
        })
      : await prisma.course.create({
          data: {
            title: item.title,
            description: item.description,
            thumbnail: item.thumbnail,
            price: item.price,
            categoryId: category.id,
            instructorId: instructor.id,
            status: 'PUBLISHED',
          },
        });

    await prisma.lesson.deleteMany({ where: { courseId: course.id } });
    await prisma.lesson.createMany({
      data: item.lessons.map(([title, description, videoUrl, content], index) => ({
        courseId: course.id,
        title,
        description,
        videoUrl,
        content: content ?? `In this lesson, you will explore ${title.toLowerCase()} and leave with a practical next step.`,
        order: index + 1,
      })),
    });
  }

  console.log(`Seeded ${catalog.length} courses with ${catalog.length * 4} lessons.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
