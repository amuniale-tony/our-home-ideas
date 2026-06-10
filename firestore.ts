import { collection, addDoc, getDocs, getDoc, doc, query, orderBy, where, serverTimestamp, Timestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";

export type PostType = "Inspiration" | "Idea" | "Suggestion" | "Question";
export type RoomCategory = "Whole House" | "Exterior" | "Living Room" | "Kitchen" | "Dining" | "Bedrooms" | "Bathrooms" | "Laundry" | "Garage" | "Landscaping" | "Budget";

export interface Post {
  id: string;
  title: string;
  description: string;
  postType: PostType;
  roomCategory: RoomCategory;
  imageUrl?: string;
  author: string;
  createdAt: Timestamp;
  commentCount?: number;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  text: string;
  createdAt: Timestamp;
}

export async function createPost(data: Omit<Post, "id" | "createdAt" | "commentCount"> & { imageFile?: File }): Promise<string> {
  let imageUrl: string | undefined;
  if (data.imageFile) {
    const storageRef = ref(storage, `posts/${Date.now()}_${data.imageFile.name}`);
    await uploadBytes(storageRef, data.imageFile);
    imageUrl = await getDownloadURL(storageRef);
  }
  const { imageFile, ...rest } = data;
  const docRef = await addDoc(collection(db, "posts"), {
    ...rest,
    imageUrl: imageUrl ?? null,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getPosts(roomFilter?: RoomCategory): Promise<Post[]> {
  let q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  if (roomFilter) {
    q = query(collection(db, "posts"), where("roomCategory", "==", roomFilter), orderBy("createdAt", "desc"));
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Post));
}

export async function getPost(id: string): Promise<Post | null> {
  const snap = await getDoc(doc(db, "posts", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Post;
}

export async function addComment(data: Omit<Comment, "id" | "createdAt">): Promise<void> {
  await addDoc(collection(db, "comments"), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function getComments(postId: string): Promise<Comment[]> {
  const q = query(collection(db, "comments"), where("postId", "==", postId), orderBy("createdAt", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Comment));
}
