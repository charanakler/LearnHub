"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, API_URL, getCategories, uploadFile, type Category } from "../../../lib/api";
import LessonVideoPlayer from "../../../components/lesson-video-player";

export default function CreateCoursePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    thumbnail: "",
    price: "0",
    categoryId: "",
    lessonTitle: "",
    lessonContent: "",
    lessonVideoUrl: "",
  });
  const [publishNow, setPublishNow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<"draft" | "published" | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Unable to load categories",
        ),
      );
  }, []);
  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const selectImage = async (file?: File) => {
    if (!file) return;
    setImageBusy(true); setError("");
    try { const result = await uploadFile<{ path: string }>(file); update("thumbnail", `${API_URL}${result.path}`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to upload image"); }
    finally { setImageBusy(false); }
  };
  const selectLessonVideo = async (file?: File) => {
    if (!file) return;
    setVideoBusy(true);
    setError("");
    try {
      const result = await uploadFile<{ path: string; mimeType: string }>(file);
      if (!result.mimeType.startsWith("video/")) {
        throw new Error("Choose a video file.");
      }
      update("lessonVideoUrl", `${API_URL}${result.path}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to upload lesson video");
    } finally {
      setVideoBusy(false);
    }
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api<{ course: { id: string } }>(
        "/courses/with-first-lesson",
        {
          method: "POST",
          body: JSON.stringify({
            title: form.title,
            description: form.description,
          thumbnail: form.thumbnail || undefined,
            price: Number(form.price),
            categoryId: form.categoryId,
            lessonTitle: form.lessonTitle,
            lessonContent: form.lessonContent,
            videoUrl: form.lessonVideoUrl || undefined,
            lessonOrder: 1,
          }),
        },
      );
      if (publishNow)
        await api(`/courses/${result.course.id}/publish`, { method: "POST" });
      setDone(publishNow ? "published" : "draft");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save course",
      );
    } finally {
      setBusy(false);
    }
  };
  if (done)
    return (
      <main className="page-shell empty-state">
        <h2>
          {done === "published"
            ? "Your course is live."
            : "Your course is saved as a draft."}
        </h2>
        <p>
          {done === "published"
            ? "Students can now find it in the catalog."
            : "You can add more lessons and publish it when it is ready."}
        </p>
        <div className="course-success-actions">
          <Link className="button button-dark" href="/teach/manage">View my courses ↗</Link>
          <Link className="button button-outline" href="/teach/create">Add another course +</Link>
        </div>
      </main>
    );
  return (
    <main className="page-shell teach-page">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">SHARE WHAT YOU KNOW</p>
          <h1>
            Put a useful idea <em>out there.</em>
          </h1>
          <p className="lede">
            Start with your course details and first lesson. Save privately
            while you build, or publish immediately.
          </p>
        </div>
      </div>
      <form className="course-form" onSubmit={submit}>
        <div className="form-section">
          <p className="eyebrow">COURSE DETAILS</p>
          <div className="form-row">
            <label>
              Course title
              <input
                required
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="e.g. Design systems for real teams"
              />
            </label>
            <label>
              Category
              <select
                required
                value={form.categoryId}
                onChange={(event) => update("categoryId", event.target.value)}
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Description
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="What will students be able to do after this course?"
            />
          </label>
          <label>
            Course image <span className="field-hint">Optional - JPG, PNG, GIF, or WEBP</span>
            <input type="file" accept="image/*" onChange={(event) => selectImage(event.target.files?.[0])} />
          </label>
          {imageBusy && <p className="field-hint">Uploading image...</p>}
          {form.thumbnail && <img className="course-image-preview" src={form.thumbnail} alt="Course preview" />}
          <label>
            Price
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => update("price", event.target.value)}
            />
          </label>
        </div>
        <div className="form-section">
          <p className="eyebrow">FIRST LESSON</p>
          <label>
            Lesson title
            <input
              required
              value={form.lessonTitle}
              onChange={(event) => update("lessonTitle", event.target.value)}
              placeholder="Start with the essential idea"
            />
          </label>
          <label>
            Lesson content
            <textarea
              required
              rows={5}
              value={form.lessonContent}
              onChange={(event) => update("lessonContent", event.target.value)}
              placeholder="Give learners a clear first step…"
            />
          </label>
          <label>
            Lesson video <span className="field-hint">Optional - upload a video file (50 MB max)</span>
            <input
              type="file"
              accept="video/*"
              onChange={(event) => selectLessonVideo(event.target.files?.[0])}
            />
          </label>
          {videoBusy && <p className="field-hint">Uploading video...</p>}
          {form.lessonVideoUrl && (
            <LessonVideoPlayer videoUrl={form.lessonVideoUrl} title={`${form.lessonTitle || "Lesson"} preview`} />
          )}
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={publishNow}
            onChange={(event) => setPublishNow(event.target.checked)}
          />{" "}
          Publish immediately when saved
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="button button-dark button-large" disabled={busy || imageBusy || videoBusy}>
          {busy ? "Saving…" : publishNow ? "Publish course" : "Save draft"}{" "}
          <span>↗</span>
        </button>
      </form>
    </main>
  );
}
