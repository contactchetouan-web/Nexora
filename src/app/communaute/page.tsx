import { db } from "@/db";
import { comments, likes, posts, users } from "@/db/schema";
import { count, desc, eq, inArray } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import CommunityFeed, { type FeedPost } from "@/components/CommunityFeed";
import { SectionHeading } from "@/components/ui";
import { MessagesSquare } from "lucide-react";
import Link from "next/link";

export default async function CommunityPage() {
  const user = await getSessionUser();
  const postRows = await db.select().from(posts).orderBy(desc(posts.createdAt)).limit(20);
  const postIds = postRows.map((p) => p.id);

  const [authors, commentRows, likeRows] = await Promise.all([
    Promise.all(postRows.map(async (p) => {
      const [a] = await db.select().from(users).where(eq(users.id, p.userId)).limit(1);
      return a;
    })),
    postIds.length ? db.select().from(comments).where(inArray(comments.postId, postIds)).orderBy(desc(comments.createdAt)) : [],
    postIds.length ? db.select().from(likes).where(inArray(likes.postId, postIds)) : [],
  ]);

  const feed: FeedPost[] = await Promise.all(
    postRows.map(async (p, i) => {
      const postComments = commentRows.filter((c) => c.postId === p.id);
      const commentAuthors = await Promise.all(postComments.map(async (c) => {
        const [a] = await db.select().from(users).where(eq(users.id, c.userId)).limit(1);
        return a;
      }));
      return {
        id: p.id,
        content: p.content,
        specialty: p.specialty,
        createdAt: p.createdAt.toISOString(),
        authorName: authors[i]?.fullName ?? "Utilisateur",
        likeCount: likeRows.filter((l) => l.postId === p.id).length,
        likedByMe: !!user && likeRows.some((l) => l.postId === p.id && l.userId === user.id),
        comments: postComments.map((c, ci) => ({
          id: c.id,
          content: c.content,
          authorName: commentAuthors[ci]?.fullName ?? "Utilisateur",
          createdAt: c.createdAt.toISOString(),
        })),
      };
    })
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Communauté"
        title="Espace d'échange"
        text="Partagez vos questions, vos réussites et vos ressources avec la communauté NEXORA."
        action={!user ? <Link href="/login" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Se connecter pour participer</Link> : undefined}
      />
      {feed.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <MessagesSquare className="h-8 w-8 text-blue-500" />
          <h3 className="mt-3 font-bold text-[#0B1F3A]">Aucune publication pour le moment</h3>
          <p className="mt-1 text-sm text-slate-500">Soyez le premier à lancer la discussion !</p>
        </div>
      ) : (
        <CommunityFeed posts={feed} currentUserId={user?.id ?? null} />
      )}
    </div>
  );
}
