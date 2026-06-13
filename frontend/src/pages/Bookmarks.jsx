import { useEffect, useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { api } from "../api/client";

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [practiceMode, setPracticeMode] = useState(false);

  const load = () => api.get("/bookmarks").then((res) => setBookmarks(res.data.bookmarks)).catch(() => setBookmarks([]));

  useEffect(() => { load(); }, []);

  const remove = async (bookmark) => {
    await api.delete(`/bookmarks/${bookmark._id}`).catch(() => {});
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Bookmarked Questions</h1>
          <p className="text-slate-600">Save important questions and revisit them in practice mode.</p>
        </div>
        <button
          onClick={() => setPracticeMode((value) => !value)}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
        >
          {practiceMode ? "Browse Mode" : "Practice Bookmarks"}
        </button>
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">No bookmarks yet. Use the bookmark icon while attempting quizzes.</div>
      ) : (
        <div className="grid gap-4">
          {bookmarks.map((bookmark, index) => (
            <article key={bookmark._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-brand">{bookmark.question?.subjectArea || bookmark.question?.subject} {bookmark.question?.courseCode ? `- ${bookmark.question.courseCode}` : ""}</p>
                  <h2 className="mt-1 font-semibold text-ink">{practiceMode ? `Question ${index + 1}` : bookmark.question?.questionText}</h2>
                  {!practiceMode && <p className="mt-2 text-sm text-slate-600">{bookmark.question?.topic} - {bookmark.question?.difficulty}</p>}
                </div>
                <div className="flex gap-2">
                  <Bookmark className="h-5 w-5 text-brand" />
                  <button onClick={() => remove(bookmark)} className="rounded-lg border border-slate-200 p-2 text-slate-500" title="Remove bookmark">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {practiceMode && (
                <div className="mt-4">
                  <h3 className="font-semibold text-ink">{bookmark.question?.questionText}</h3>
                  <div className="mt-3 grid gap-2">
                    {bookmark.question?.options?.map((option) => (
                      <button key={option} className="rounded-lg border border-slate-200 px-3 py-2 text-left text-sm text-slate-700 hover:border-brand hover:bg-blue-50">
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
