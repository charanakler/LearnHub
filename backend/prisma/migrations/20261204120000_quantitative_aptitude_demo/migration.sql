-- Create the demo category if it does not exist.
INSERT INTO "Category" ("id", "name", "description", "createdAt")
VALUES (
    gen_random_uuid()::text,
    'Quantitative Aptitude',
    'Build speed and accuracy with practical quantitative problem-solving.',
    CURRENT_TIMESTAMP
)
ON CONFLICT ("name") DO UPDATE
SET "description" = EXCLUDED."description";

-- Add one published demo course for the seeded instructor.
INSERT INTO "Course" (
    "id",
    "title",
    "description",
    "thumbnail",
    "price",
    "status",
    "instructorId",
    "categoryId",
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid()::text,
    'Quantitative Aptitude: Percentages',
    'Practice percentage questions commonly used in aptitude tests, with a worked example and a short video lesson.',
    'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=85',
    0,
    'PUBLISHED',
    instructor."id",
    category."id",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "User" AS instructor
JOIN "Category" AS category ON category."name" = 'Quantitative Aptitude'
WHERE instructor."email" = 'maya.rao@learnhub.local'
  AND NOT EXISTS (
      SELECT 1
      FROM "Course" AS existing
      WHERE existing."title" = 'Quantitative Aptitude: Percentages'
        AND existing."instructorId" = instructor."id"
  );

-- Add the worked lesson and Khan Academy video once.
INSERT INTO "Lesson" (
    "id",
    "title",
    "description",
    "videoUrl",
    "content",
    "order",
    "courseId",
    "createdAt"
)
SELECT
    gen_random_uuid()::text,
    'Solving percentage problems',
    'Learn how to find a percentage of a quantity and apply the method to discounts.',
    'https://www.youtube.com/watch?v=d1oNF88SAgg',
    'Worked example: A jacket costs ₹1,500 and is discounted by 20%. Convert 20% to 0.20, then calculate 1,500 × 0.20 = ₹300 discount. Subtract the discount from the original price: ₹1,500 − ₹300 = ₹1,200 sale price. Try the same steps with a 15% discount on ₹2,000.',
    1,
    demo_course."id",
    CURRENT_TIMESTAMP
FROM "Course" AS demo_course
JOIN "User" AS instructor ON instructor."id" = demo_course."instructorId"
WHERE demo_course."title" = 'Quantitative Aptitude: Percentages'
  AND instructor."email" = 'maya.rao@learnhub.local'
  AND NOT EXISTS (
      SELECT 1
      FROM "Lesson" AS existing
      WHERE existing."courseId" = demo_course."id"
        AND existing."title" = 'Solving percentage problems'
  );
