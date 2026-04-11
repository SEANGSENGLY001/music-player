/**
 * Extract YouTube video ID from various URL formats:
 *   https://www.youtube.com/watch?v=dQw4w9WgXcQ
 *   https://youtu.be/dQw4w9WgXcQ
 *   https://www.youtube.com/embed/dQw4w9WgXcQ
 *   https://youtube.com/shorts/dQw4w9WgXcQ
 */
export function extractYouTubeId(url) {
  if (!url) return null
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([^&\s]+)/,
    /(?:youtu\.be\/)([^?\s]+)/,
    /(?:youtube\.com\/embed\/)([^?\s]+)/,
    /(?:youtube\.com\/shorts\/)([^?\s]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

/**
 * Fetch video metadata using YouTube oEmbed API (no API key needed).
 * Returns: { title, thumbnail, author_name }
 */
export async function fetchYouTubeMeta(videoId) {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`
  const oEmbedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`

  const res = await fetch(oEmbedUrl)
  if (!res.ok) {
    throw new Error('Could not fetch video info. Make sure the video is public.')
  }
  const data = await res.json()
  return {
    title: data.title,
    thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    author_name: data.author_name,
  }
}
