"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Flag, Heart, Loader2, MessageCircle, Send } from "lucide-react";
import { addCommentAction, createPostAction, reportContentAction, toggleLikeAction } from "@/lib/actions/community";
import { Avatar } from "@/components/ui";
import { useActionForm } from "@/components/useActionForm";

export type FeedPost = {
  id: string;
  content: string;
  specialty: string | null;
  createdAt: string;
  authorName: string;
  likeCount: number;
  likedByMe: boolean;
  comments: { id: string; content: string; authorName: string; createdAt: string }[];
};

export default function CommunityFeed({ posts, currentUserId }: { posts: FeedPost[]; currentUserId: string | null }) {
  const postForm = useActionForm(createPostAction);
  const [reporting, setReporting] = useState<string | null>(null);
  const reportForm = useActionForm(reportContentAction);

  return (
    <div className="space-y-6">
      {currentUserId && (
        <form onSubmit={postForm.handleSubmit} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
          <h2 className="font-extrabold text-[#0B1F3A]">Partager avec la communauté</h2>
          {postForm.state?.error && <p className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {postForm.state.error}</p>}
          {postForm.state?.ok && <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><CheckCircle2 className="h-4 w-4" /> Publication partagée !</p>}
          <textarea name="content" required rows={3} placeholder="Une question, une astuce, un projet à partager…"
            className="mt-3 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <input name="specialty" placeholder="Spécialité (ex. Data, Développement…)" className="w-full max-w-xs rounded-full border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-500 sm:w-auto sm:flex-1" />
            <button disabled={postForm.pending} className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
              {postForm.pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Publier
            </button>
          </div>
        </form>
      )}

      {posts.map((p) => (
        <article key={p.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
          <div className="flex items-center gap-3">
            <Avatar name={p.authorName} size="h-10 w-10 text-sm" />
            <div className="flex-1">
              <p className="font-bold text-[#0B1F3A]">{p.authorName}</p>
              <p className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleString("fr-FR")}{p.specialty ? ` · ${p.specialty}` : ""}</p>
            </div>
            {currentUserId && currentUserId !== p.authorName && (
              <button onClick={() => setReporting(reporting === p.id ? null : p.id)} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600" title="Signaler cette publication">
                <Flag className="h-3.5 w-3.5" /> Signaler
              </button>
            )}
          </div>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-700">{p.content}</p>

          {reporting === p.id && (
            <form onSubmit={reportForm.handleSubmit} className="mt-4 rounded-2xl bg-red-50/60 p-4 ring-1 ring-red-100">
              <input type="hidden" name="targetType" value="post" />
              <input type="hidden" name="targetId" value={p.id} />
              <label className="text-sm font-semibold text-red-800">Motif du signalement</label>
              <input name="reason" required placeholder="Ex. : contenu inapproprié, spam…" className="mt-2 w-full rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-400" />
              {reportForm.state?.ok && <p className="mt-2 text-sm font-medium text-emerald-700">{reportForm.state.message}</p>}
              <button className="mt-3 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white">Envoyer le signalement</button>
            </form>
          )}

          <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
            <button
              onClick={async () => { await toggleLikeAction(p.id); }}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${p.likedByMe ? "bg-red-50 text-red-600 ring-1 ring-red-200" : "text-slate-600 hover:bg-slate-100"}`}
            >
              <Heart className={`h-4 w-4 ${p.likedByMe ? "fill-current" : ""}`} /> {p.likeCount} J'aime
            </button>
            <span className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-slate-600">
              <MessageCircle className="h-4 w-4" /> {p.comments.length} commentaire(s)
            </span>
          </div>

          {p.comments.length > 0 && (
            <div className="mt-4 space-y-3">
              {p.comments.map((c) => (
                <div key={c.id} className="flex gap-3 rounded-2xl bg-[#F5F7FB] p-3.5 ring-1 ring-slate-200/60">
                  <Avatar name={c.authorName} size="h-8 w-8 text-xs" />
                  <div>
                    <p className="text-sm"><strong className="text-[#0B1F3A]">{c.authorName}</strong> <span className="text-xs text-slate-400">· {new Date(c.createdAt).toLocaleString("fr-FR")}</span></p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentUserId && (
            <form action={addCommentAction} className="mt-4 flex gap-2">
              <input type="hidden" name="postId" value={p.id} />
              <input name="content" required placeholder="Écrire un commentaire…" className="flex-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <button className="rounded-full bg-[#0B1F3A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#122c52]">Répondre</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
