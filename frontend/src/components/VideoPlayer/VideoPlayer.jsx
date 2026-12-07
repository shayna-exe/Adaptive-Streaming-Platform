import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Settings, Loader2, AlertTriangle } from 'lucide-react';
import { QUALITY_LEVELS, QUALITY_BITRATES } from '../../utils/constants';

const HOVER_SHOW =
  'opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100';

/**
 * VideoPlayer
 *  - Demo mode (source = null): plays the prepared 360p-1080p files and swaps between
 *    them as the ABR engine changes quality.
 *  - Link mode (source = { kind, url, id, label }): plays the user's own link. Quality is
 *    chosen by the source, so the simulated quality controls are hidden.
 */
export function VideoPlayer({
  currentQuality = '720p',
  isBuffering = false,
  bufferLevel = 0,
  mode = 'adaptive',
  onModeChange,
  onQualityChange,
  source = null,
  onSourceReset,
}) {
  const videoRef = useRef(null);
  const loadedSrc = useRef('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [videoError, setVideoError] = useState('');

  const demoSrc = `/videos/video_${currentQuality}.mp4`;
  const isYouTube = source?.kind === 'youtube';

  // Attach the user's own link (file, HLS or DASH). YouTube uses an iframe instead.
  useEffect(() => {
    setVideoError('');
    loadedSrc.current = '';
    const video = videoRef.current;
    if (!source || isYouTube || !video) return undefined;

    let cancelled = false;
    let cleanup = () => {};
    const fail = (text) => { if (!cancelled) setVideoError(text); };

    if (source.kind === 'file') {
      video.src = source.url;
      video.load();
    } else if (source.kind === 'hls') {
      import('hls.js').then(({ default: Hls }) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
          const hls = new Hls();
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) fail('This stream could not be loaded. The host may block other sites, or the link may be wrong.');
          });
          hls.loadSource(source.url);
          hls.attachMedia(video);
          cleanup = () => hls.destroy();
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = source.url;
        } else {
          fail('This browser cannot play HLS streams.');
        }
      }).catch(() => fail('The HLS player could not be loaded.'));
    } else if (source.kind === 'dash') {
      import('dashjs').then((mod) => {
        if (cancelled) return;
        const dash = mod.default || mod;
        const player = dash.MediaPlayer().create();
        player.on('error', () => fail('This stream could not be loaded. The host may block other sites, or the link may be wrong.'));
        player.initialize(video, source.url, false);
        cleanup = () => player.reset();
      }).catch(() => fail('The DASH player could not be loaded.'));
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [source, isYouTube]);

  // Demo video: swap the file when ABR changes quality, keeping position and play state.
  useEffect(() => {
    const video = videoRef.current;
    if (source || !video || loadedSrc.current === demoSrc) return;

    const first = loadedSrc.current === '';
    const resumeAt = first ? 0 : video.currentTime;
    const wasPlaying = !video.paused;
    loadedSrc.current = demoSrc;
    setVideoError('');

    const restore = () => {
      video.removeEventListener('loadedmetadata', restore);
      // Nudge past the first (often black) frame so a still picture shows before play.
      video.currentTime = resumeAt > 0 ? resumeAt : 0.1;
      if (wasPlaying) video.play().catch(() => {});
    };
    video.addEventListener('loadedmetadata', restore);
    video.src = demoSrc;
    video.load();
  }, [demoSrc, source, isYouTube]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const handleVolume = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
    }
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
    if (isMuted && volume === 0) {
      setVolume(1);
      videoRef.current.volume = 1;
    }
  };

  const handleError = () => {
    setVideoError(
      source
        ? 'This link could not be played. The host may block other sites, or the file type may not be supported.'
        : 'demo-missing'
    );
  };

  const showControls = !isYouTube && !videoError;

  return (
    <div className="panel p-2">
      <div className="group relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-[inset_0_0_0_1px_rgba(0,0,0,0.8),inset_0_8px_24px_rgba(0,0,0,0.6)]">
        {isYouTube ? (
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${source.id}`}
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <video
            ref={videoRef}
            className="h-full w-full bg-black object-contain"
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={handleError}
          />
        )}

        {videoError && !isYouTube && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gray-950 p-6 text-center">
            {videoError === 'demo-missing' ? (
              <>
                <Settings size={44} className="mb-4 text-gray-600" aria-hidden="true" />
                <h3 className="mb-2 text-lg font-semibold text-gray-50">Video file not found</h3>
                <p className="max-w-md text-sm text-gray-400">
                  Place the sample videos in the <code className="rounded bg-gray-800 px-1 py-0.5 text-gray-300">public/videos/</code> folder.
                  <br /><br />
                  Required files: video_360p.mp4, video_480p.mp4, video_720p.mp4, video_1080p.mp4
                </p>
              </>
            ) : (
              <>
                <AlertTriangle size={44} className="mb-4 text-brass-400" aria-hidden="true" />
                <h3 className="mb-2 text-lg font-semibold text-gray-50">Could not play this link</h3>
                <p className="max-w-md text-sm text-gray-400">{videoError}</p>
                {onSourceReset && (
                  <button type="button" onClick={onSourceReset} className="keycap mt-4 px-4 py-2 text-sm">
                    Back to demo video
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {showControls && !isPlaying && !isBuffering && (
          <button
            type="button"
            onClick={togglePlay}
            className="absolute inset-0 z-10 flex items-center justify-center"
            aria-label="Play video"
          >
            <span className="keycap flex h-16 w-16 items-center justify-center rounded-full">
              <Play size={28} aria-hidden="true" />
            </span>
          </button>
        )}

        {isBuffering && !source && !videoError && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
            <Loader2 size={48} className="animate-spin text-white" aria-label="Buffering" />
          </div>
        )}

        {showControls && (
          <div className={`absolute inset-x-0 top-0 z-20 flex items-start justify-between p-3 ${HOVER_SHOW}`}>
            <div className="flex flex-col gap-1">
              <span className="glass w-fit rounded-md px-2 py-1 font-mono text-xs font-semibold text-gray-50">
                {source ? source.label : `${currentQuality} / ${QUALITY_BITRATES[currentQuality]} Mbps`}
              </span>
              {!source && (
                <span className="glass w-fit rounded-md px-2 py-0.5 text-xs text-gray-300">
                  Buffer: {Number(bufferLevel).toFixed(1)}s
                </span>
              )}
            </div>
            {!source && (
              <span className="glass inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold uppercase text-gray-100">
                <span className={`led ${mode === 'adaptive' ? 'led-on' : ''}`} aria-hidden="true" />
                {mode}
              </span>
            )}
          </div>
        )}

        {showControls && (
          <div className={`glass absolute inset-x-3 bottom-3 z-20 flex items-center justify-between rounded-lg px-3 py-2 ${HOVER_SHOW}`}>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlay}
                className="text-gray-50 transition-colors hover:text-green-400"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={22} /> : <Play size={22} />}
              </button>

              <div className="group/vol flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="text-gray-50 transition-colors hover:text-green-400"
                  aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                <input
                  type="range" min="0" max="1" step="0.05" value={isMuted ? 0 : volume}
                  onChange={handleVolume}
                  aria-label="Volume"
                  className="w-0 cursor-pointer accent-green-500 opacity-0 transition-all duration-300 group-hover/vol:w-20 group-hover/vol:opacity-100 focus:w-20 focus:opacity-100"
                />
              </div>
            </div>

            {!source && (
              <div className="relative flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  className="text-gray-50 transition-colors hover:text-green-400"
                  aria-label="Stream settings"
                  aria-expanded={showSettings}
                >
                  <Settings size={20} />
                </button>

                {showSettings && (
                  <div className="panel absolute bottom-full right-0 mb-4 min-w-[200px] p-3">
                    <div className="mb-3">
                      <p className="mb-2 text-xs font-semibold text-gray-400">Mode</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onModeChange && onModeChange('adaptive')}
                          className={`flex-1 rounded border px-2 py-1 text-xs font-medium ${mode === 'adaptive' ? 'border-green-500/50 bg-green-500/20 text-green-300' : 'border-gray-700 text-gray-400 hover:bg-gray-800'}`}
                        >
                          Adaptive
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeChange && onModeChange('fixed')}
                          className={`flex-1 rounded border px-2 py-1 text-xs font-medium ${mode === 'fixed' ? 'border-steel-500/50 bg-steel-500/20 text-steel-300' : 'border-gray-700 text-gray-400 hover:bg-gray-800'}`}
                        >
                          Fixed
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-semibold text-gray-400">Quality</p>
                      <div className="flex flex-col gap-1">
                        {QUALITY_LEVELS.map((q) => (
                          <button
                            type="button"
                            key={q}
                            disabled={mode === 'adaptive'}
                            onClick={() => onQualityChange && onQualityChange(q)}
                            className={`flex items-center justify-between rounded px-2 py-1 text-left text-sm
                              ${currentQuality === q ? 'bg-gray-800 font-medium text-white' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'}
                              ${mode === 'adaptive' ? 'cursor-not-allowed opacity-50' : ''}
                            `}
                          >
                            <span>{q}</span>
                            {currentQuality === q && <span className="led led-on" aria-hidden="true" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default VideoPlayer;
