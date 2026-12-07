// Turns a pasted link into something the player knows how to open.

const YOUTUBE_HOSTS = [
  'youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com',
  'youtube-nocookie.com', 'www.youtube-nocookie.com',
];

/**
 * Returns { kind, url, label, id? } for a playable link, or { error } with a message
 * written for the person who pasted it.
 * kind: 'file' | 'hls' | 'dash' | 'youtube'
 */
export function parseVideoUrl(raw) {
  const text = (raw || '').trim();
  if (!text) return { error: 'Paste a video link first.' };

  let url;
  try {
    url = new URL(text);
  } catch (e) {
    return { error: 'That does not look like a link. Start it with https://' };
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return { error: 'Only http and https links work.' };
  }
  if (url.protocol === 'http:' && window.location.protocol === 'https:') {
    return { error: 'This site is secure, so the browser blocks http links. Use an https link.' };
  }

  const host = url.hostname.toLowerCase();

  let id = null;
  if (host === 'youtu.be') {
    id = url.pathname.slice(1).split('/')[0];
  } else if (YOUTUBE_HOSTS.includes(host)) {
    if (url.pathname === '/watch') {
      id = url.searchParams.get('v');
    } else {
      const m = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
      if (m) id = m[1];
    }
    if (id === null) return { error: 'Could not find a video in that YouTube link.' };
  }
  if (id !== null) {
    if (!/^[\w-]{11}$/.test(id)) return { error: 'Could not find a video in that YouTube link.' };
    return { kind: 'youtube', id, url: text, label: 'YouTube' };
  }

  const path = url.pathname.toLowerCase();
  if (path.endsWith('.m3u8')) return { kind: 'hls', url: text, label: 'HLS stream' };
  if (path.endsWith('.mpd')) return { kind: 'dash', url: text, label: 'DASH stream' };
  return { kind: 'file', url: text, label: 'Video file' };
}
