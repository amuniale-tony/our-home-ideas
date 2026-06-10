import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Camera, Loader2, X, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuthor } from "@/hooks/useAuthor";
import { createPost, PostType } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { useCustomCategories } from "@/hooks/useCustomCategories";

const POST_TYPES: PostType[] = ["Inspiration", "Idea", "Suggestion", "Question"];

export default function NewPost() {
  const [, setLocation] = useLocation();
  const { author } = useAuthor();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoryInputRef = useRef<HTMLInputElement>(null);

  const { allCategories, addCategory } = useCustomCategories();

  const [loading, setLoading] = useState(false);
  const [postType, setPostType] = useState<PostType>("Idea");
  const [roomCategory, setRoomCategory] = useState<string>("Whole House");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startAddingCategory = () => {
    setAddingCategory(true);
    setTimeout(() => categoryInputRef.current?.focus(), 50);
  };

  const commitNewCategory = () => {
    const saved = addCategory(newCategoryName);
    if (saved) setRoomCategory(saved);
    setNewCategoryName("");
    setAddingCategory(false);
  };

  const cancelNewCategory = () => {
    setNewCategoryName("");
    setAddingCategory(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !author) {
      toast({ title: "Please fill in all required fields." });
      return;
    }

    setLoading(true);
    try {
      await createPost({
        title,
        description,
        postType,
        roomCategory: roomCategory as any,
        author,
        imageFile: imageFile || undefined,
      });
      setLocation("/");
    } catch (error) {
      console.error("Failed to create post", error);
      toast({
        title: "Error",
        description: "Failed to create your post. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF8] font-sans pb-safe">
      <header className="sticky top-0 z-10 bg-[#FAFAF8]/95 backdrop-blur-md pt-safe border-b border-gray-100 flex items-center px-4 h-16">
        <Link
          href="/"
          className="w-10 h-10 flex items-center justify-center -ml-2 text-gray-600 active:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 ml-2">New Post</h1>
      </header>

      <main className="p-4 max-w-md mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Post Type */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">What are you sharing?</label>
            <div className="grid grid-cols-2 gap-2">
              {POST_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPostType(type)}
                  data-testid={`button-post-type-${type}`}
                  className={`h-12 rounded-xl text-sm font-medium transition-all ${
                    postType === type
                      ? "bg-[#6B8F71] text-white shadow-md shadow-[#6B8F71]/20 scale-[1.02]"
                      : "bg-white text-gray-600 border border-gray-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Room Category */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Which area?</label>
            <div className="flex flex-wrap gap-2 items-center">
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setRoomCategory(cat)}
                  data-testid={`chip-category-${cat}`}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                    roomCategory === cat
                      ? "bg-gray-800 text-white"
                      : "bg-white text-gray-600 border border-gray-200"
                  }`}
                >
                  {cat}
                </button>
              ))}

              {/* Add custom category inline */}
              {addingCategory ? (
                <div className="flex items-center gap-1.5">
                  <input
                    ref={categoryInputRef}
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (newCategoryName.trim()) commitNewCategory();
                      }
                      if (e.key === "Escape") cancelNewCategory();
                    }}
                    placeholder="e.g. Pool"
                    className="h-10 w-28 px-3 rounded-full text-sm border border-[#6B8F71] bg-white focus:outline-none focus:ring-2 focus:ring-[#6B8F71]/30"
                    data-testid="input-new-category"
                  />
                  <button
                    type="button"
                    onClick={commitNewCategory}
                    disabled={!newCategoryName.trim()}
                    className="w-9 h-9 rounded-full bg-[#6B8F71] text-white flex items-center justify-center disabled:opacity-40"
                    data-testid="button-confirm-category"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={cancelNewCategory}
                    className="w-9 h-9 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center"
                    data-testid="button-cancel-category"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startAddingCategory}
                  className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 text-gray-400 flex items-center justify-center hover:border-[#6B8F71] hover:text-[#6B8F71] transition-colors"
                  data-testid="button-add-category"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-gray-700">
              Title
            </label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g., Farmhouse sink idea"
              className="h-14 rounded-xl bg-white border-gray-200 text-lg"
              required
              data-testid="input-title"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-gray-700">
              Description
            </label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why do you like this? Any thoughts?"
              className="min-h-[120px] rounded-xl bg-white border-gray-200 text-base resize-none p-4"
              required
              data-testid="textarea-description"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2 pb-6">
            <label className="text-sm font-medium text-gray-700">Photo (optional)</label>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageChange}
            />

            {imagePreview ? (
              <div className="relative rounded-2xl overflow-hidden aspect-video bg-gray-100 border border-gray-200">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/50 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 rounded-2xl border-2 border-dashed border-gray-300 bg-white flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors active:bg-gray-100"
                data-testid="button-upload-image"
              >
                <Camera className="w-8 h-8 mb-2 text-gray-400" />
                <span className="text-sm font-medium">Tap to add photo</span>
              </button>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading || !title.trim() || !description.trim()}
            className="w-full h-14 rounded-xl bg-[#6B8F71] hover:bg-[#5a7a60] text-white text-lg font-medium shadow-sm transition-all active:scale-[0.98]"
            data-testid="button-submit-post"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Post to Family Board"}
          </Button>
        </form>
      </main>
    </div>
  );
}
