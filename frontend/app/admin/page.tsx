"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  api,
  getStoredUser,
  type Category,
  type Course,
  type User,
} from "../../lib/api";

type AdminUser = User & { createdAt?: string };

export default function AdminPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryEditForm, setCategoryEditForm] = useState({
    name: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    thumbnail: "",
    price: "0",
    categoryId: "",
  });

  const loadAdminData = async () => {
    const [userList, courseList, categoryResult] = await Promise.all([
      api<AdminUser[]>("/users"),
      api<Course[]>("/courses/mine"),
      api<{ categories: Category[] }>("/categories"),
    ]);
    setUsers(userList);
    setCourses(courseList);
    setCategories(categoryResult.categories ?? []);
  };

  useEffect(() => {
    const stored = getStoredUser();
    setCurrentUser(stored);
    if (!stored)
      return setError("Please log in as an admin to open this page.");
    if (stored.role !== "ADMIN")
      return setError("This page is available only to admin users.");
    loadAdminData().catch((cause) =>
      setError(
        cause instanceof Error ? cause.message : "Unable to load admin data",
      ),
    );
  }, []);

  const counts = useMemo(
    () => ({
      students: users.filter((user) => user.role === "STUDENT").length,
      instructors: users.filter((user) => user.role === "INSTRUCTOR").length,
      active: users.filter((user) => user.isActive).length,
      published: courses.filter((course) => course.status === "PUBLISHED")
        .length,
    }),
    [users, courses],
  );

  const updateUser = async (
    user: AdminUser,
    changes: Partial<Pick<AdminUser, "role" | "isActive">>,
  ) => {
    setBusyId(user.id);
    setError("");
    try {
      const updated = await api<AdminUser>(`/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      });
      setUsers((items) =>
        items.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update user",
      );
    } finally {
      setBusyId("");
    }
  };

  const deleteUser = async (user: AdminUser) => {
    if (
      !window.confirm(
        `Delete ${user.firstName} ${user.lastName}? This cannot be undone.`,
      )
    )
      return;
    setBusyId(`delete-${user.id}`);
    setError("");
    try {
      await api(`/users/${user.id}`, { method: "DELETE" });
      setUsers((items) => items.filter((item) => item.id !== user.id));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to delete user",
      );
    } finally {
      setBusyId("");
    }
  };

  const createCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!categoryName.trim()) return;
    setBusyId("category");
    setError("");
    try {
      const result = await api<{ category: Category }>("/categories", {
        method: "POST",
        body: JSON.stringify({
          name: categoryName.trim(),
          description: categoryDescription.trim() || undefined,
        }),
      });
      setCategories((items) => [result.category, ...items]);
      setCategoryName("");
      setCategoryDescription("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create category",
      );
    } finally {
      setBusyId("");
    }
  };

  const startEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryEditForm({
      name: category.name,
      description: category.description ?? "",
    });
    setError("");
  };

  const saveCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingCategory) return;
    setBusyId(`category-${editingCategory.id}`);
    setError("");
    try {
      const result = await api<{ category: Category }>(
        `/categories/${editingCategory.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: categoryEditForm.name.trim(),
            description: categoryEditForm.description.trim() || undefined,
          }),
        },
      );
      setCategories((items) =>
        items.map((item) =>
          item.id === result.category.id ? result.category : item,
        ),
      );
      setEditingCategory(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update category",
      );
    } finally {
      setBusyId("");
    }
  };

  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`Delete ${category.name}? This cannot be undone.`))
      return;
    setBusyId(`delete-category-${category.id}`);
    setError("");
    try {
      await api(`/categories/${category.id}`, { method: "DELETE" });
      setCategories((items) => items.filter((item) => item.id !== category.id));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to delete category",
      );
    } finally {
      setBusyId("");
    }
  };

  const startEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail ?? "",
      price: String(course.price),
      categoryId: course.category?.id ?? "",
    });
    setError("");
  };

  const saveCourse = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingCourse) return;
    setBusyId(`course-${editingCourse.id}`);
    setError("");
    try {
      const result = await api<{ course: Course }>(
        `/courses/${editingCourse.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            title: courseForm.title,
            description: courseForm.description,
            thumbnail: courseForm.thumbnail || undefined,
            price: Number(courseForm.price),
            categoryId: courseForm.categoryId,
          }),
        },
      );
      setCourses((items) =>
        items.map((item) =>
          item.id === result.course.id
            ? {
                ...item,
                ...result.course,
                category:
                  categories.find(
                    (category) => category.id === courseForm.categoryId,
                  ) ?? item.category,
              }
            : item,
        ),
      );
      setEditingCourse(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update course",
      );
    } finally {
      setBusyId("");
    }
  };

  const deleteCourse = async (course: Course) => {
    if (!window.confirm(`Delete ${course.title}? This cannot be undone.`))
      return;
    setBusyId(`delete-course-${course.id}`);
    setError("");
    try {
      await api(`/courses/${course.id}`, { method: "DELETE" });
      setCourses((items) => items.filter((item) => item.id !== course.id));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to delete course",
      );
    } finally {
      setBusyId("");
    }
  };

  if (!currentUser || currentUser.role !== "ADMIN")
    return (
      <main className="page-shell admin-page">
        <div className="admin-guard">
          <p className="eyebrow">ADMIN AREA</p>
          <h1>Admin access required.</h1>
          <p>{error || "Sign in with an admin account to continue."}</p>
          <Link className="button button-dark" href="/login">
            Go to login
          </Link>
        </div>
      </main>
    );

  return (
    <main className="page-shell admin-page">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">LEARNHUB CONTROL CENTER</p>
          <h1>
            Good morning, <em>{currentUser.firstName}.</em>
          </h1>
          <p className="lede">
            Keep an eye on the people, courses, and activity across your
            learning community.
          </p>
        </div>
        <Link className="button button-dark" href="/teach">
          Create a course <span>↗</span>
        </Link>
      </div>
      {error && <p className="form-error">{error}</p>}
      <section className="admin-stats">
        <div>
          <strong>{users.length}</strong>
          <span>Total users</span>
        </div>
        <div>
          <strong>{counts.students}</strong>
          <span>Students</span>
        </div>
        <div>
          <strong>{counts.instructors}</strong>
          <span>Instructors</span>
        </div>
        <div>
          <strong>{counts.published}</strong>
          <span>Published courses</span>
        </div>
      </section>
      <section className="admin-panel admin-category-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">COURSE ORGANIZATION</p>
            <h2>Create category</h2>
          </div>
          <span>{categories.length} categories</span>
        </div>
        <form className="admin-category-form" onSubmit={createCategory}>
          <input
            required
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="e.g. Data Science"
          />
          <input
            value={categoryDescription}
            onChange={(event) => setCategoryDescription(event.target.value)}
            placeholder="Short description (optional)"
          />
          <button
            className="button button-dark"
            disabled={busyId === "category"}
          >
            {busyId === "category" ? "Creating..." : "Add category"}
          </button>
        </form>
        {editingCategory && (
          <form className="admin-category-edit-form" onSubmit={saveCategory}>
            <input
              required
              value={categoryEditForm.name}
              onChange={(event) =>
                setCategoryEditForm({
                  ...categoryEditForm,
                  name: event.target.value,
                })
              }
              placeholder="Category name"
            />
            <input
              value={categoryEditForm.description}
              onChange={(event) =>
                setCategoryEditForm({
                  ...categoryEditForm,
                  description: event.target.value,
                })
              }
              placeholder="Category description"
            />
            <div className="admin-category-edit-actions">
              <button
                className="button button-dark"
                disabled={busyId === `category-${editingCategory.id}`}
              >
                {busyId === `category-${editingCategory.id}`
                  ? "Saving..."
                  : "Save changes"}
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setEditingCategory(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        <div className="admin-category-list">
          {categories.map((category) => (
            <span className="admin-category-chip" key={category.id}>
              <b>{category.name}</b>
              <button type="button" onClick={() => startEditCategory(category)}>
                Edit
              </button>
              <button
                type="button"
                className="admin-category-delete"
                disabled={busyId === `delete-category-${category.id}`}
                onClick={() => deleteCategory(category)}
              >
                Delete
              </button>
            </span>
          ))}
        </div>
      </section>
      <section className="admin-grid">
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">PEOPLE</p>
              <h2>User management</h2>
            </div>
            <span>{counts.active} active</span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(["STUDENT", "INSTRUCTOR", "ADMIN"] as const).map((role) => {
                  const roleUsers = users.filter((user) => user.role === role);
                  const roleLabel = role === "STUDENT" ? "Students" : role === "INSTRUCTOR" ? "Instructors" : "Admins";

                  return (
                    <Fragment key={role}>
                      <tr className={`admin-people-section admin-people-${role.toLowerCase()}`}>
                        <td colSpan={4}>
                          <strong>{roleLabel}</strong>
                          <span>{roleUsers.length} people</span>
                        </td>
                      </tr>
                      {roleUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>
                        {user.firstName} {user.lastName}
                      </strong>
                      <small>{user.email}</small>
                    </td>
                    <td>
                      <select
                        value={user.role}
                        disabled={busyId === user.id}
                        onChange={(event) =>
                          updateUser(user, {
                            role: event.target.value as User["role"],
                          })
                        }
                      >
                        <option value="STUDENT">Student</option>
                        <option value="INSTRUCTOR">Instructor</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td>
                      <span
                        className={`admin-status ${user.isActive ? "is-active" : "is-inactive"}`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="admin-actions">
                      <button
                        className="admin-action"
                        disabled={
                          busyId === user.id || user.id === currentUser.id
                        }
                        onClick={() =>
                          updateUser(user, { isActive: !user.isActive })
                        }
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        className="admin-action admin-delete-action"
                        disabled={
                          busyId === user.id || user.id === currentUser.id
                        }
                        onClick={() => deleteUser(user)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                      ))}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">CATALOG</p>
              <h2>Recent courses</h2>
            </div>
            <Link href="/courses">View catalog ↗</Link>
          </div>
          {editingCourse && (
            <form className="admin-course-edit-form" onSubmit={saveCourse}>
              <input
                required
                value={courseForm.title}
                onChange={(event) =>
                  setCourseForm({ ...courseForm, title: event.target.value })
                }
                placeholder="Course title"
              />
              <textarea
                required
                rows={3}
                value={courseForm.description}
                onChange={(event) =>
                  setCourseForm({
                    ...courseForm,
                    description: event.target.value,
                  })
                }
                placeholder="Course description"
              />
              <div className="admin-course-edit-row">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={courseForm.price}
                  onChange={(event) =>
                    setCourseForm({ ...courseForm, price: event.target.value })
                  }
                  placeholder="Price"
                />
                <select
                  required
                  value={courseForm.categoryId}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      categoryId: event.target.value,
                    })
                  }
                >
                  <option value="">Choose category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="url"
                value={courseForm.thumbnail}
                onChange={(event) =>
                  setCourseForm({
                    ...courseForm,
                    thumbnail: event.target.value,
                  })
                }
                placeholder="Course image URL (optional)"
              />
              <div className="admin-course-edit-actions">
                <button
                  className="button button-dark"
                  disabled={busyId === `course-${editingCourse.id}`}
                >
                  {busyId === `course-${editingCourse.id}`
                    ? "Saving..."
                    : "Save changes"}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => setEditingCourse(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
          <div className="admin-course-list">
            {courses.slice(0, 8).map((course) => (
              <div className="admin-course-row" key={course.id}>
                <div>
                  <strong>{course.title}</strong>
                  <span>
                    {course.category?.name ?? "Uncategorized"} ·{" "}
                    {course._count?.enrollments ?? 0} students
                  </span>
                </div>
                <b
                  className={`course-status ${course.status === "PUBLISHED" ? "published" : ""}`}
                >
                  {course.status ?? "DRAFT"}
                </b>
                <div className="admin-course-actions">
                  <button
                    className="admin-action"
                    onClick={() => startEditCourse(course)}
                  >
                    Edit
                  </button>
                  <button
                    className="admin-action admin-delete-action"
                    disabled={busyId === `delete-course-${course.id}`}
                    onClick={() => deleteCourse(course)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {!courses.length && (
              <p className="admin-empty">No courses have been created yet.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
