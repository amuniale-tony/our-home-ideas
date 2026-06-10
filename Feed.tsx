import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "wouter";
import { Home, Plus, Search, Check, X } from "lucide-react";
import { getPosts, Post } from "@/lib/firestore";
import { PostCard } from "@/components/PostCard";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomCategories } from "@/hooks/useCustomCategories";

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRoom, setActiveRoom] = useState<string>("All");

  const { allCategories, addCategory } = useCustomCategories();
  const filterCategories = ["All", ...allCategories];

  const [addingFilter, setAddingFilter] = useState(false);
  const [newFilterName, setNewFilterName] = useState("");
  const filterInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingFilter) {
      setTimeout(() => filterInputRef.current?.focus(), 50);
    }
  }, [addingFilter]);

  useEffect(() => {
    async function loadPosts() {
      setLoading(true);
      try {
        const data = await getPosts();
        setPosts(data);
      } catch (error) {
        console.error("Error loading posts:", error);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRoom = activeRoom === "All" || post.roomCategory === activeRoom;
      return matchesSearch && matchesRoom;
    });
  }, [posts, searchQuery, activeRoom]);

  const commitFilterCategory = () => {
    const saved = addCategory(newFilterName);
    if (saved) setActiveRoom(saved);
    setNewFilterName("");
    setAddingFilter(false);
  };

  const cancelFilterCategory = () => {
    setNewFilterName("");
    setAddingFilter(false);
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF8] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#FAFAF8]/95 backdrop-blur-md pt-safe border-b border-gray-100">
        <div className="px-4 pt-4 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#6B8F71] text-white flex items-center justify-center shadow-sm">
              <Home className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Our Home Ideas</h1>
          </div>
          <Link
            href="/new"
            className="h-10 w-10 rounded-full bg-[#6B8F71] text-white flex items-center justify-center shadow-sm hover:bg-[#5a7a60] transition-colors active:scale-95"
          >
            <Plus className="w-5 h-5" />
          </Link>
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search ideas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-white border-none shadow-sm rounded-xl text-base"
              data-testid="input-search"
            />
          </div>
        </div>

        {/* Room Filter Chips */}
        <div className="pl-4 pb-4 overflow-x-auto no-scrollbar flex gap-2 items-center">
          {filterCategories.map((room) => (
            <button
              key={room}
              onClick={() => setActiveRoom(room)}
              data-testid={`chip-filter-${room}`}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors flex-shrink-0 ${
                activeRoom === room
                  ? "bg-[#6B8F71] text-white shadow-sm"
                  : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              {room}
            </button>
          ))}

          {/* Add custom category */}
          {addingFilter ? (
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <input
                ref={filterInputRef}
                value={newFilterName}
                onChange={(e) => setNewFilterName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newFilterName.trim()) commitFilterCategory();
                  if (e.key === "Escape") cancelFilterCategory();
                }}
                placeholder="Category name"
                className="h-9 w-32 px-3 rounded-full text-sm border border-[#6B8F71] bg-white focus:outline-none focus:ring-2 focus:ring-[#6B8F71]/30"
                data-testid="input-new-filter-category"
              />
              <button
                onClick={commitFilterCategory}
                disabled={!newFilterName.trim()}
                className="w-8 h-8 rounded-full bg-[#6B8F71] text-white flex items-center justify-center disabled:opacity-40 flex-shrink-0"
                data-testid="button-confirm-filter-category"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={cancelFilterCategory}
                className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center flex-shrink-0"
                data-testid="button-cancel-filter-category"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingFilter(true)}
              className="w-9 h-9 rounded-full border-2 border-dashed border-gray-300 text-gray-400 flex items-center justify-center hover:border-[#6B8F71] hover:text-[#6B8F71] transition-colors flex-shrink-0"
              data-testid="button-add-filter-category"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}

          <div className="pr-4 flex-shrink-0" />
        </div>
      </header>

      {/* Feed Content */}
      <main className="px-4 pt-4 max-w-md mx-auto">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <Skeleton className="w-full aspect-video rounded-xl mb-4" />
                <Skeleton className="h-4 w-24 mb-3 rounded-full" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-8" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPosts.length > 0 ? (
          filteredPosts.map((post, i) => <PostCard key={post.id} post={post} index={i} />)
        ) : (
          <div className="py-20 text-center px-4">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-200">
              <Home className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h2>
            <p className="text-gray-500 mb-8">
              {searchQuery || activeRoom !== "All"
                ? "Try adjusting your filters to see more ideas."
                : "It's quiet here. Be the first to share an idea for the new house!"}
            </p>
            {!(searchQuery || activeRoom !== "All") && (
              <Link
                href="/new"
                className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-[#6B8F71] text-white font-medium shadow-sm hover:bg-[#5a7a60] transition-colors"
              >
                Create the first post
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
