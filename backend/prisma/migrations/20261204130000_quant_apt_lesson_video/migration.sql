UPDATE "Lesson" AS lesson
SET "videoUrl" = 'https://www.youtube.com/watch?v=d1oNF88SAgg'
FROM "Course" AS course
WHERE lesson."courseId" = course."id"
  AND course."title" = 'Quantitative Aptitude'
  AND lesson."title" = 'Percentages, Ratios, and Averages'
  AND lesson."videoUrl" IS NULL;
