/**
 * Parses a YouTube URL and extracts the 11-character video ID.
 * Returns null if the URL is invalid or cannot be parsed.
 */
export function getYouTubeId(url: string): string | null {
  if (!url) return null;

  // Clean the URL
  const trimmedUrl = url.trim();

  // Regular expression to handle various YouTube URL formats:
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - https://www.youtube.com/embed/VIDEO_ID
  // - https://www.youtube.com/shorts/VIDEO_ID
  // - youtube.com/v/VIDEO_ID
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = trimmedUrl.match(regExp);

  if (match && match[2] && match[2].length === 11) {
    return match[2];
  }

  // Fallback for simple 11 character IDs entered directly
  if (trimmedUrl.length === 11 && !trimmedUrl.includes('/') && !trimmedUrl.includes('?')) {
    return trimmedUrl;
  }

  return null;
}

/**
 * Generates a thumbnail URL for a given YouTube video ID.
 */
export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

/**
 * Formats seconds into HH:MM:SS or MM:SS format.
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const formattedMins = mins.toString().padStart(2, '0');
  const formattedSecs = secs.toString().padStart(2, '0');

  if (hrs > 0) {
    return `${hrs}:${formattedMins}:${formattedSecs}`;
  }
  return `${mins}:${formattedSecs}`; // e.g. 5:02 or 05:02. Let's make mins 2 digits for consistency or keep standard. Let's pad it if we want.
}
