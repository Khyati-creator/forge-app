/**
 * youtubeService.js
 * Parses YouTube URLs, extracts video IDs, thumbnails, timestamp parameters,
 * and segments timestamped transcripts into coordinate-anchored evidence cards.
 */

/**
 * Extracts YouTube video ID from various URL formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 */
export function extractYouTubeId(url) {
  if (!url) return null;
  const regExp = /(?:youtube(?:-nocookie)?\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

/**
 * Extracts timestamp in seconds from a YouTube URL
 * Handles: ?t=120, &t=120s, ?t=2m30s, ?t=1h2m30s
 */
export function extractTimestampSeconds(url) {
  if (!url) return 0;
  const match = url.match(/[?&]t=([0-9hms]+)/);
  if (!match) return 0;
  
  const raw = match[1];
  if (/^\d+$/.test(raw)) {
    return parseInt(raw, 10);
  }

  let totalSeconds = 0;
  const hours = raw.match(/(\d+)h/);
  const minutes = raw.match(/(\d+)m/);
  const seconds = raw.match(/(\d+)s/);

  if (hours) totalSeconds += parseInt(hours[1], 10) * 3600;
  if (minutes) totalSeconds += parseInt(minutes[1], 10) * 60;
  if (seconds) totalSeconds += parseInt(seconds[1], 10);

  return totalSeconds;
}

/**
 * Formats seconds into MM:SS or HH:MM:SS
 */
export function formatSecondsToTimestamp(seconds) {
  if (!seconds || isNaN(seconds)) return '00:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Parses timestamp string (e.g. "04:12" or "1:04:12" or "252") into seconds
 */
export function parseTimestampStringToSeconds(str) {
  if (!str) return 0;
  const trimmed = str.trim();
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);

  const parts = trimmed.split(':').map((p) => parseInt(p, 10));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

/**
 * Gets high-quality thumbnail URL for YouTube video
 */
export function getYouTubeThumbnail(videoId) {
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Builds responsive embed URL with autoplay and start parameter
 */
export function getYouTubeEmbedUrl(videoId, startSeconds = 0) {
  if (!videoId) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&start=${Math.max(0, startSeconds)}&rel=0`;
}

/**
 * Segments a transcript or raw timestamped text into coordinate-anchored entries
 * Example input:
 * 00:30 Light exposure triggers melanopsin in retinal ganglion cells.
 * 04:15 Temperature drops 1-2 degrees to facilitate Stage 3 slow-wave sleep.
 */
export function parseTranscriptIntoSources(rawTranscript, videoTitle, videoUrl, category = 'General Knowledge') {
  const videoId = extractYouTubeId(videoUrl);
  if (!rawTranscript || !rawTranscript.trim()) return [];

  const lines = rawTranscript.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const timeRegex = /(?:\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?|\b(\d{1,2}:\d{2})\b)/;
  const results = [];

  let currentTimestamp = '00:00';
  let currentText = '';

  for (const line of lines) {
    const timeMatch = line.match(timeRegex);
    if (timeMatch) {
      if (currentText.trim()) {
        const secs = parseTimestampStringToSeconds(currentTimestamp);
        const directUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}&t=${secs}s` : videoUrl;
        results.push({
          id: `yt-${Date.now()}-${results.length}`,
          type: 'youtube',
          title: videoTitle ? `${videoTitle} (${currentTimestamp})` : `YouTube Segment (${currentTimestamp})`,
          url: directUrl,
          badge: `YouTube Video • ${currentTimestamp}`,
          coordinate: `YouTube ${currentTimestamp}`,
          snippet: currentText.trim().slice(0, 240) + (currentText.length > 240 ? '...' : ''),
          fullText: currentText.trim(),
          selected: true,
          category: category.trim() || 'General Knowledge'
        });
      }
      currentTimestamp = timeMatch[1] || timeMatch[2];
      currentText = line.replace(timeMatch[0], '').trim();
    } else {
      currentText += ' ' + line.trim();
    }
  }

  // Flush remaining segment
  if (currentText.trim()) {
    const secs = parseTimestampStringToSeconds(currentTimestamp);
    const directUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}&t=${secs}s` : videoUrl;
    results.push({
      id: `yt-${Date.now()}-${results.length}`,
      type: 'youtube',
      title: videoTitle ? `${videoTitle} (${currentTimestamp})` : `YouTube Segment (${currentTimestamp})`,
      url: directUrl,
      badge: `YouTube Video • ${currentTimestamp}`,
      coordinate: `YouTube ${currentTimestamp}`,
      snippet: currentText.trim().slice(0, 240) + (currentText.length > 240 ? '...' : ''),
      fullText: currentText.trim(),
      selected: true,
      category: category.trim() || 'General Knowledge'
    });
  }

  return results;
}
