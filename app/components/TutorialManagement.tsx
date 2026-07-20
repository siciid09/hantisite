"use client";

import React, { useState, useEffect, FormEvent, useMemo } from 'react';
import { auth } from '@/lib/firebaseConfig';
import {
  Video,
  Plus,
  Search,
  Trash2,
  Edit,
  X,
  Loader2,
  CheckCircle,
  ExternalLink,
  BookOpen,
  Clock,
  RefreshCw,
  PlusCircle,
  AlertCircle
} from 'lucide-react';

// --- Types ---
interface Step {
  title: string;
  description: string;
}

interface Tutorial {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  videoUrl: string;
  thumbnailUrl: string;
  content?: string;
  keyTakeaways?: string[];
  steps?: Step[];
  createdAt?: string;
}

// --- API Helper ---
async function fetchTutorialsApi(url: string, options: RequestInit = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const token = await user.getIdToken();
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP Error! Status: ${response.status}`);
  return data;
}

export default function TutorialManagement() {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("System Basics");
  const [duration, setDuration] = useState("05:00");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [content, setContent] = useState("");
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>([""]);
  const [steps, setSteps] = useState<Step[]>([{ title: "", description: "" }]);

  // Load Tutorials
  const loadTutorials = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTutorialsApi('/api/tutorials');
      setTutorials(Array.isArray(data) ? data : data.tutorials || []);
    } catch (err: any) {
      setError(err.message || "Failed to load tutorials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTutorials();
  }, []);

  // Filtered List
  const filteredTutorials = useMemo(() => {
    return tutorials.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [tutorials, searchTerm, selectedCategory]);

  const categoriesList = ["All", "System Basics", "Point of Sale", "Inventory Management", "Multi-Account Routing", "Advanced Analytics"];

  // Open Add/Edit Modal
  const openModal = (tutorialToEdit?: Tutorial) => {
    if (tutorialToEdit) {
      setEditingId(tutorialToEdit.id);
      setTitle(tutorialToEdit.title);
      setDescription(tutorialToEdit.description);
      setCategory(tutorialToEdit.category);
      setDuration(tutorialToEdit.duration || "05:00");
      setVideoUrl(tutorialToEdit.videoUrl);
      setThumbnailUrl(tutorialToEdit.thumbnailUrl || "");
      setContent(tutorialToEdit.content || "");
      setKeyTakeaways(tutorialToEdit.keyTakeaways && tutorialToEdit.keyTakeaways.length > 0 ? tutorialToEdit.keyTakeaways : [""]);
      setSteps(tutorialToEdit.steps && tutorialToEdit.steps.length > 0 ? tutorialToEdit.steps : [{ title: "", description: "" }]);
    } else {
      setEditingId(null);
      setTitle("");
      setDescription("");
      setCategory("System Basics");
      setDuration("05:00");
      setVideoUrl("");
      setThumbnailUrl("");
      setContent("");
      setKeyTakeaways([""]);
      setSteps([{ title: "", description: "" }]);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  // Submit Handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      title,
      description,
      category,
      duration,
      videoUrl,
      thumbnailUrl,
      content,
      keyTakeaways: keyTakeaways.filter(t => t.trim() !== ""),
      steps: steps.filter(s => s.title.trim() !== "")
    };

    try {
      if (editingId) {
        await fetchTutorialsApi(`/api/tutorials?id=${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await fetchTutorialsApi('/api/tutorials', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      closeModal();
      loadTutorials();
    } catch (err: any) {
      alert(`Save Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Handler
  const handleDelete = async (id: string, titleStr: string) => {
    if (!window.confirm(`Are you sure you want to delete "${titleStr}"?`)) return;
    try {
      await fetchTutorialsApi(`/api/tutorials?id=${id}`, { method: 'DELETE' });
      setTutorials(prev => prev.filter(t => t.id !== id));
    } catch (err: any) {
      alert(`Delete Error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Tutorial Management</h2>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Add, update, and organize video and text guides for system users.
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 active:scale-95"
        >
          <Plus className="h-4 w-4" /> Add New Tutorial
        </button>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200/60 bg-white p-4 shadow-sm ring-1 ring-gray-900/5 dark:border-gray-700/60 dark:bg-gray-800/90 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tutorials by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border-0 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 ring-1 ring-inset ring-gray-200 transition-all focus:ring-2 focus:ring-blue-600 dark:bg-gray-900/50 dark:text-white dark:ring-gray-700"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border-0 bg-gray-50 py-2.5 px-4 text-sm font-medium text-gray-700 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900/50 dark:text-gray-200 dark:ring-gray-700"
          >
            {categoriesList.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>

          <button
            onClick={loadTutorials}
            className="rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
            title="Refresh List"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Tutorials Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTutorials.map((tutorial) => (
            <div
              key={tutorial.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-sm ring-1 ring-gray-900/5 transition-all dark:border-gray-700/60 dark:bg-gray-800"
            >
              <div className="relative aspect-video w-full bg-gray-100 dark:bg-gray-900">
                {tutorial.thumbnailUrl ? (
                  <img src={tutorial.thumbnailUrl} alt={tutorial.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    <Video className="h-10 w-10" />
                  </div>
                )}
                <span className="absolute bottom-2 right-2 rounded-md bg-gray-900/80 px-2 py-0.5 text-xs font-semibold text-white">
                  {tutorial.duration || "05:00"}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                  <BookOpen className="h-3 w-3" />
                  {tutorial.category}
                </span>

                <h3 className="line-clamp-1 text-base font-bold text-gray-900 dark:text-white">{tutorial.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-xs text-gray-500 dark:text-gray-400">{tutorial.description}</p>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700/50">
                  <a
                    href={`/tutorials/${tutorial.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Preview <ExternalLink className="h-3 w-3" />
                  </a>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openModal(tutorial)}
                      className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-gray-700 dark:hover:text-blue-400"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(tutorial.id, tutorial.title)}
                      className="rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredTutorials.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-gray-500">
              No tutorials found matching your criteria.
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b pb-4 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingId ? "Edit Tutorial Module" : "Create New Tutorial Module"}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                  >
                    {categoriesList.filter(c => c !== "All").map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500">Duration (MM:SS)</label>
                  <input
                    type="text"
                    required
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">Video Embed / Source URL</label>
                <input
                  type="url"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/embed/..."
                  className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">Thumbnail Image URL</label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">Description</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">Detailed Text Content</label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Comprehensive written guide..."
                  className="mt-1 w-full rounded-xl border-0 bg-gray-50 px-4 py-2.5 text-sm ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:ring-gray-700"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : editingId ? "Update Tutorial" : "Save Tutorial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}