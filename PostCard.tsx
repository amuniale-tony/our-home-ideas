import { Post } from "@/lib/firestore";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

export const POST_TYPE_COLORS: Record<string, string> = {
  Inspiration: "bg-teal-100 text-teal-800",
  Idea: "bg-purple-100 text-purple-800",
  Suggestion: "bg-amber-100 text-amber-800",
  Question: "bg-rose-100 text-rose-800",
};

export function PostCard({ post, index }: { post: Post; index: number }) {
  const badgeColor = POST_TYPE_COLORS[post.postType] || "bg-gray-100 text-gray-800";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3, ease: "easeOut" }}
    >
      <Link href={`/post/${post.id}`} className="block">
        <article className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100/50 mb-4 active:scale-[0.98] transition-transform">
          {post.imageUrl && (
            <div className="w-full aspect-video bg-gray-100 overflow-hidden">
              <img
                src={post.imageUrl}
                alt={post.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}
          
          <div className="p-5">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeColor}`}>
                {post.postType}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                {post.roomCategory}
              </span>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 mb-2 leading-tight line-clamp-2">
              {post.title}
            </h3>
            
            <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
              {post.description}
            </p>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50/80">
              <div className="flex items-center text-xs text-gray-500 font-medium">
                <span className="text-gray-900">{post.author}</span>
                <span className="mx-1.5">&middot;</span>
                <span>
                  {post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                </span>
              </div>
              
              <div className="flex items-center gap-1.5 text-gray-400">
                <MessageCircle className="w-4 h-4" />
                <span className="text-xs font-medium">{post.commentCount || 0}</span>
              </div>
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
