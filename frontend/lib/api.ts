export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
  isActive?: boolean;
};
export type Category = {
  id: string;
  name: string;
  description?: string | null;
};
export type Course = {
  id: string;
  title: string;
  description: string;
  thumbnail?: string | null;
  price: number;
  status?: string;
  category?: Category;
  instructor?: { id?: string; firstName: string; lastName: string };
  lessons?: Lesson[];
  _count?: { enrollments: number };
  isDemo?: boolean;
};
export type Lesson = {
  id: string;
  title: string;
  description?: string | null;
  videoUrl?: string | null;
  content?: string | null;
  order: number;
};
export type Instructor = {
  id: string;
  firstName: string;
  lastName: string;
  courses: { id: string; title: string; _count: { enrollments: number } }[];
  totalCourses: number;
  totalStudents: number;
};
export type LiveClass = {
  id: string;
  title: string;
  description?: string | null;
  meetingUrl: string;
  scheduledAt: string;
  duration?: number | null;
  courseId?: string;
  course?: { id: string; title: string };
  instructor?: { firstName: string; lastName: string };
};

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
export function getYouTubeEmbedUrl(videoUrl: string | null | undefined) {
  if (!videoUrl) return null;
  try {
    const url = new URL(videoUrl);
    if (url.protocol !== "https:") return null;

    let videoId: string | null = null;
    if (url.hostname === "youtu.be") {
      videoId = url.pathname.slice(1);
    } else if (
      url.hostname === "youtube.com" ||
      url.hostname === "www.youtube.com" ||
      url.hostname === "m.youtube.com"
    ) {
      videoId =
        url.pathname === "/watch"
          ? url.searchParams.get("v")
          : url.pathname.startsWith("/embed/")
            ? url.pathname.slice("/embed/".length)
            : null;
    }

    return videoId && /^[\w-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}
export function getLessonVideoEmbedUrl(
  videoUrl: string | null | undefined,
  categoryName: string | null | undefined,
  courseTitle?: string | null,
) {
  if (videoUrl) return getYouTubeEmbedUrl(videoUrl);
  if (
    [categoryName, courseTitle].some((value) =>
      value?.trim().toLowerCase().includes("quantitative aptitude"),
    )
  ) {
    return getYouTubeEmbedUrl("https://www.youtube.com/watch?v=d1oNF88SAgg");
  }
  return null;
}
const DEMO_COURSES: Course[] = [
  {
    id: "demo-design-systems",
    title: "Design systems for real teams",
    description:
      "Build a shared visual language that helps teams move faster and make better decisions.",
    price: 0,
    isDemo: true,
    category: { id: "demo-design", name: "Design" },
    instructor: { firstName: "Maya", lastName: "Chen" },
  },
  {
    id: "demo-javascript",
    title: "JavaScript, without the fog",
    description:
      "A practical path from fundamentals to confident, readable JavaScript.",
    price: 1499,
    isDemo: true,
    category: { id: "demo-code", name: "Development" },
    instructor: { firstName: "Arjun", lastName: "Rao" },
  },
  {
    id: "demo-writing",
    title: "Write ideas people remember",
    description:
      "Find the clear, human sentence hiding inside every complicated idea.",
    price: 799,
    isDemo: true,
    category: { id: "demo-writing", name: "Communication" },
    instructor: { firstName: "Nora", lastName: "Williams" },
  },
];
export function getToken() {
  return typeof window === "undefined"
    ? null
    : localStorage.getItem("learnhub_access_token");
}
export const AUTH_CHANGED_EVENT = "learnhub-auth-changed";
export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const value = localStorage.getItem("learnhub_user");
  if (!value) return null;
  try {
    return JSON.parse(value) as User;
  } catch {
    return null;
  }
}
export function storeSession(session: {
  accessToken: string;
  refreshToken?: string;
  user: User;
}) {
  if (typeof window === "undefined") return;
  localStorage.setItem("learnhub_access_token", session.accessToken);
  if (session.refreshToken)
    localStorage.setItem("learnhub_refresh_token", session.refreshToken);
  localStorage.setItem("learnhub_user", JSON.stringify(session.user));
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}
export function signOut() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("learnhub_access_token");
    localStorage.removeItem("learnhub_refresh_token");
    localStorage.removeItem("learnhub_user");
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message ?? "Something went wrong");
  return body as T;
}
export async function uploadFile<T>(file: File): Promise<T> {
  const token = getToken();
  const data = new FormData();
  data.append("file", file);
  const response = await fetch(`${API_URL}/uploads`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: data,
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message ?? "Unable to upload file");
  return body as T;
}
export async function getCourses(query = "") {
  const browserQuery =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).toString()
      : "";
  const effectiveQuery = query || browserQuery;
  try {
    const result = await api<{ courses: Course[] }>(
      `/courses${effectiveQuery ? `?${effectiveQuery}` : ""}`,
    );
    return result.courses?.length
      ? result.courses
      : effectiveQuery
        ? []
        : DEMO_COURSES;
  } catch (error) {
    if (effectiveQuery) throw error;
    return DEMO_COURSES;
  }
}
export async function getCategories() {
  const result = await api<{ categories: Category[] }>("/categories");
  return result.categories ?? [];
}
export async function getInstructors() {
  const result = await api<{ instructors: Instructor[] }>('/instructors');
  return result.instructors ?? [];
}
