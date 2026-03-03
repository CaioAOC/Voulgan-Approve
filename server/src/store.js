const now = Date.now();

const clients = [
  {
    id: "client-1",
    name: "Maria Silva",
    email: "maria@empresa.com",
    company: "Empresa XYZ",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
    isActive: true,
  },
  {
    id: "client-2",
    name: "Joao Santos",
    email: "joao@startup.com",
    company: "Startup ABC",
    avatarUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
    isActive: true,
  },
  {
    id: "client-3",
    name: "Ana Costa",
    email: "ana@boutique.com",
    company: "Boutique Fashion",
    avatarUrl:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
    isActive: true,
  },
];

const videos = [
  {
    id: "1",
    title: "Reels Campanha Setembro #1",
    description: "Conteudo para campanha de lancamento da nova colecao",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    duration: 30,
    uploadedAt: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString(),
    deadline: new Date(now + 1000 * 60 * 60 * 10).toISOString(),
    status: "pending",
    priority: "high",
    type: "Instagram Reels",
    clientId: "client-1",
    storageProvider: "direct-url",
  },
  {
    id: "2",
    title: "Stories Promocao Black Friday",
    description: "Anuncio de ofertas especiais para Black Friday",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    duration: 15,
    uploadedAt: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
    deadline: new Date(now + 1000 * 60 * 60 * 24).toISOString(),
    status: "pending",
    priority: "medium",
    type: "Instagram Stories",
    clientId: "client-1",
    storageProvider: "direct-url",
  },
  {
    id: "3",
    title: "TikTok Tutorial Produto #5",
    description: "Tutorial de uso do novo produto X",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=800",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration: 45,
    uploadedAt: new Date(now - 1000 * 60 * 60 * 24 * 5).toISOString(),
    deadline: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString(),
    status: "approved",
    priority: "low",
    type: "TikTok",
    clientId: "client-1",
    storageProvider: "direct-url",
  },
  {
    id: "4",
    title: "YouTube Shorts - Tendencias 2026",
    description: "Video sobre as principais tendencias para o proximo ano",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    duration: 60,
    uploadedAt: new Date(now - 1000 * 60 * 60 * 24 * 4).toISOString(),
    deadline: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
    status: "rejected",
    priority: "medium",
    type: "YouTube Shorts",
    feedback: "A edicao precisa ser mais dinamica e com melhor trilha.",
    feedbackCategories: ["Edicao", "Audio"],
    clientId: "client-2",
    storageProvider: "direct-url",
  },
];

const reviews = [];

const driveMappings = [
  {
    clientId: "client-1",
    clientName: "Maria Silva",
    googleDriveFolderId: "1A2B3C4D5E6F7G8H9I0J",
    lastSync: new Date(now - 1000 * 60 * 60).toISOString(),
  },
  {
    clientId: "client-2",
    clientName: "Joao Santos",
    googleDriveFolderId: "2B3C4D5E6F7G8H9I0J1K",
    lastSync: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
  },
];

function getClientByEmail(email) {
  return clients.find((client) => client.email.toLowerCase() === email.toLowerCase());
}

function canAccessVideo(video, user) {
  if (user.role === "admin") return true;
  const client = getClientByEmail(user.email);
  if (!client) return false;
  return video.clientId === client.id;
}

export function listVideos({ status, clientId, user }) {
  let filtered = [...videos];

  if (status) {
    filtered = filtered.filter((video) => video.status === status);
  }

  if (user.role === "client") {
    const client = getClientByEmail(user.email);
    if (!client) return [];
    filtered = filtered.filter((video) => video.clientId === client.id);
  } else if (clientId) {
    filtered = filtered.filter((video) => video.clientId === clientId);
  }

  return filtered.sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt));
}

export function createReview({ videoId, status, feedback, feedbackCategories, user }) {
  const video = videos.find((item) => item.id === videoId);
  if (!video) {
    return { error: "VIDEO_NOT_FOUND" };
  }

  if (!canAccessVideo(video, user)) {
    return { error: "FORBIDDEN" };
  }

  if (!["approved", "rejected"].includes(status)) {
    return { error: "INVALID_STATUS" };
  }

  const review = {
    id: `review-${reviews.length + 1}`,
    videoId,
    status,
    feedback: feedback || "",
    feedbackCategories: Array.isArray(feedbackCategories) ? feedbackCategories : [],
    reviewedBy: user.email,
    reviewedAt: new Date().toISOString(),
  };

  reviews.push(review);
  video.status = status;
  video.feedback = review.feedback;
  video.feedbackCategories = review.feedbackCategories;

  return { review, video };
}

export function listClientsWithStats() {
  return clients.map((client) => {
    const clientVideos = videos.filter((video) => video.clientId === client.id);
    return {
      ...client,
      videosTotal: clientVideos.length,
      videosPending: clientVideos.filter((video) => video.status === "pending").length,
      videosApproved: clientVideos.filter((video) => video.status === "approved").length,
      videosRejected: clientVideos.filter((video) => video.status === "rejected").length,
      lastActivity:
        clientVideos
          .map((video) => video.uploadedAt)
          .sort((a, b) => Date.parse(b) - Date.parse(a))[0] || null,
    };
  });
}

export function getMetrics() {
  const totalVideos = videos.length;
  const approvedVideos = videos.filter((video) => video.status === "approved").length;
  const pendingVideos = videos.filter((video) => video.status === "pending").length;
  const totalClients = clients.length;

  let avgReviewHours = 0;
  if (reviews.length > 0) {
    const totalReviewTime = reviews.reduce((sum, review) => {
      const reviewedVideo = videos.find((video) => video.id === review.videoId);
      if (!reviewedVideo) return sum;
      const diffMs = Date.parse(review.reviewedAt) - Date.parse(reviewedVideo.uploadedAt);
      return sum + Math.max(0, diffMs);
    }, 0);
    avgReviewHours = Math.round((totalReviewTime / reviews.length / (1000 * 60 * 60)) * 10) / 10;
  }

  return {
    totalClients,
    totalVideos,
    pendingVideos,
    approvalRate: totalVideos === 0 ? 0 : Math.round((approvedVideos / totalVideos) * 100),
    avgReviewHours,
    recentActivity: reviews
      .slice(-10)
      .reverse()
      .map((review) => ({
        id: review.id,
        type: review.status,
        reviewedBy: review.reviewedBy,
        videoId: review.videoId,
        reviewedAt: review.reviewedAt,
      })),
  };
}

export function listDriveMappings() {
  return driveMappings;
}
