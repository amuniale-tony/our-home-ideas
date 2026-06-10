import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { getPost, getComments, addComment, Post, Comment } from "@/lib/firestore";
import { useAuthor } from "@/hooks/useAuthor";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { POST_TYPE_COLORS } from "@/components/PostCard";
import { useToast } from "@/hooks/use-toast";

export default function PostDetail() {
  const [, params] = useRoute("/post/:id");
  const id = params?.id;
  const { author } = useAuthor();
  const { toast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (!id) return;
    async function loadData() {
      try {
        const [postData, commentsData] = await Promise.all([
          getPost(id!),
          getComments(id!)
        ]);
        setPost(postData);
        setComments(commentsData);
      } catch (error) {
        console.error("Failed to load post:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !author || !id) return;

    setSubmittingComment(true);
    try {
      const commentData = {
        postId: id,
        author,
        text: newComment.trim(),
      };
      await addComment(commentData);
      
      // Optimistic update
      setComments(prev => [...prev, { 
        ...commentData, 
        id: Date.now().toString(),
        createdAt: { toDate: () => new Date() } as any 
      }]);
      
      setNewComment("");
    } catch (error) {
      console.error("Failed to add comment:", error);
      toast({ title: "Failed to add comment", variant: "destructive" });
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-[#FAFAF8]">
        <header className="sticky top-0 bg-[#FAFAF8]/95 px-4 h-16 flex items-center">
          <Skeleton className="w-10 h-10 rounded-full" />
        </header>
        <div className="p-4 max-w-md mx-auto space-y-4">
          <Skeleton className="w-full aspect-video rounded-3xl" />
          <Skeleton className="w-32 h-6 rounded-full" />
          <Skeleton className="w-3/4 h-8" />
          <Skeleton className="w-full h-24" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-[100dvh] bg-[#FAFAF8] flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Post not found</h2>
        <p className="text-gray-500 mb-6">This post may have been deleted or doesn't exist.</p>
        <Link href="/" className="h-12 px-6 rounded-full bg-[#6B8F71] text-white font-medium flex items-center justify-center">
          Back to Feed
        </Link>
      </div>
    );
  }

  const badgeColor = POST_TYPE_COLORS[post.postType] || "bg-gray-100 text-gray-800";

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF8] font-sans flex flex-col">
      <header className="sticky top-0 z-10 bg-[#FAFAF8]/95 backdrop-blur-md pt-safe border-b border-gray-100 flex items-center px-4 h-16">
        <Link href="/" className="w-10 h-10 flex items-center justify-center -ml-2 text-gray-600 active:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-sm font-medium text-gray-500 ml-2">Back to Feed</h1>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full pb-32">
        {post.imageUrl && (
          <div className="w-full aspect-[4/3] sm:aspect-video bg-gray-100">
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="w-full h-full object-cover" 
            />
          </div>
        )}

        <div className="p-5 bg-white rounded-b-3xl shadow-sm border-b border-gray-100">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${badgeColor}`}>
              {post.postType}
            </span>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
              {post.roomCategory}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-4 leading-snug">
            {post.title}
          </h1>

          <p className="text-gray-700 text-base leading-relaxed mb-6 whitespace-pre-wrap">
            {post.description}
          </p>

          <div className="flex items-center text-sm text-gray-500">
            <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold mr-3">
              {post.author.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-gray-900">{post.author}</span>
              <span>{post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "Just now"}</span>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="p-5">
          <h3 className="font-semibold text-gray-900 mb-6 flex items-center">
            Comments <span className="ml-2 px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 text-xs">{comments.length}</span>
          </h3>

          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center font-medium text-gray-600 text-sm">
                  {comment.author.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="bg-white p-3.5 rounded-2xl rounded-tl-none shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-900 mb-1">{comment.author}</p>
                    <p className="text-gray-700 text-[15px]">{comment.text}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 ml-1">
                    {comment.createdAt ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                  </p>
                </div>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-center text-gray-500 py-4 text-sm">No comments yet. Start the conversation!</p>
            )}
          </div>
        </div>
      </main>

      {/* Add Comment Fixed Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-safe z-20">
        <div className="max-w-md mx-auto">
          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <Input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="h-12 rounded-full bg-gray-100 border-transparent focus-visible:ring-[#6B8F71] text-base px-5"
            />
            <button
              type="submit"
              disabled={!newComment.trim() || submittingComment}
              className="w-12 h-12 flex-shrink-0 rounded-full bg-[#6B8F71] text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#5a7a60] transition-colors"
            >
              {submittingComment ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </form>
          {author && <p className="text-xs text-center text-gray-400 mt-2">Posting as <span className="font-medium">{author}</span></p>}
        </div>
      </div>
    </div>
  );
}
