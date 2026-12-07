import { useState } from 'react';
import { Link2, RotateCcw } from 'lucide-react';
import { parseVideoUrl } from '../../utils/videoSource';

/**
 * AddVideo - a link box under the player. Loading a link swaps the player's source;
 * "Back to demo video" returns to the simulated adaptive stream.
 */
export default function AddVideo({ source = null, onLoad, onReset }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const parsed = parseVideoUrl(value);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setError('');
    onLoad(parsed);
  };

  return (
    <div className="panel p-4">
      <form onSubmit={submit} noValidate className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="video-url" className="sr-only">Video link</label>
        <div className="well flex flex-1 items-center gap-2 px-3">
          <Link2 size={16} className="shrink-0 text-gray-500" aria-hidden="true" />
          <input
            id="video-url"
            type="url"
            inputMode="url"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Paste a video link: mp4, HLS (.m3u8), DASH (.mpd) or YouTube"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby="video-url-help"
            className="w-full bg-transparent py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none"
          />
        </div>
        <button type="submit" className="keycap keycap-active px-5 py-2.5 text-sm">
          Load video
        </button>
      </form>

      <div id="video-url-help" className="mt-2 text-xs">
        {error ? (
          <p role="alert" className="text-red-400">{error}</p>
        ) : source ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-gray-400">
            <span>
              Playing your {source.label}. Its quality is chosen by the source, so the simulated
              quality controls do not apply to it.
            </span>
            <button
              type="button"
              onClick={onReset}
              className="keycap inline-flex items-center gap-1.5 px-3 py-1.5"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Back to demo video
            </button>
          </div>
        ) : (
          <p className="text-gray-500">
            Works with direct video files, HLS and DASH streams, and YouTube links. Streams
            protected by DRM are not supported.
          </p>
        )}
      </div>
    </div>
  );
}
