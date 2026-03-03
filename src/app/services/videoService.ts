import { getSessionUser } from "@/app/lib/auth";
import type { Video } from "@/app/data/data";

type VideoStatus = "pending" | "approved" | "rejected";

interface VideosResponse {
  success: boolean;
  videos: Array<
    Omit<Video, "uploadedAt" | "deadline"> & {
      uploadedAt: string;
      deadline: string;
    }
  >;
  message?: string;
}

interface ReviewResponse {
  success: boolean;
  message?: string;
}

function getApiUrl(path: string) {
  const base = import.meta.env.VITE_API_BASE_URL || "";
  return `${base}${path}`;
}

function getAuthHeaders() {
  const session = getSessionUser();
  if (!session?.token) {
    throw new Error("Sessao expirada. Faca login novamente.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.token}`,
  };
}

function parseVideo(video: VideosResponse["videos"][number]): Video {
  return {
    ...video,
    uploadedAt: new Date(video.uploadedAt),
    deadline: new Date(video.deadline),
  };
}

export async function fetchVideos(status?: VideoStatus): Promise<Video[]> {
  const query = status ? `?status=${status}` : "";
  const response = await fetch(getApiUrl(`/api/videos${query}`), {
    headers: getAuthHeaders(),
  });

  const data: VideosResponse = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message || "Falha ao carregar videos");
  }

  return data.videos.map(parseVideo);
}

export async function submitVideoReview(params: {
  videoId: string;
  status: "approved" | "rejected";
  feedback?: string;
  feedbackCategories?: string[];
}): Promise<void> {
  const response = await fetch(getApiUrl("/api/reviews"), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(params),
  });

  const data: ReviewResponse = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message || "Falha ao enviar review");
  }
}
