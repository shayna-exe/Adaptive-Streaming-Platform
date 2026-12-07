import { getBufferStateColor } from '../../utils/formatters';

/**
 * BufferBar - the playback buffer as a segmented meter, one lamp per second.
 *
 * Props:
 *   bufferSeconds (float): current buffer in seconds
 *   bufferState (string): 'SAFE' | 'WARNING' | 'CRITICAL' | 'BUFFERING'
 *   isBuffering (bool): true when playback is stalled
 *   maxBuffer (float): maximum buffer capacity (default 30s)
 */
const SEGMENTS = 30;

export function BufferBar({ bufferSeconds = 0, bufferState = 'SAFE', isBuffering = false, maxBuffer = 30 }) {
  const percentage = Math.min(100, Math.max(0, (bufferSeconds / maxBuffer) * 100));
  const lit = Math.round((percentage / 100) * SEGMENTS);

  let lampColor = 'bg-green-400 shadow-[0_0_6px_rgba(95,212,122,0.7)]';
  if (isBuffering || bufferState === 'BUFFERING') lampColor = 'bg-red-500 shadow-[0_0_6px_rgba(224,103,90,0.7)] animate-pulse';
  else if (bufferState === 'CRITICAL' || percentage < 20) lampColor = 'bg-red-500 shadow-[0_0_6px_rgba(224,103,90,0.7)]';
  else if (bufferState === 'WARNING' || percentage < 40) lampColor = 'bg-brass-400 shadow-[0_0_6px_rgba(224,185,94,0.6)]';

  const badgeColor = getBufferStateColor(isBuffering ? 'BUFFERING' : bufferState);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-300">Buffer</span>
          <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${badgeColor} ${isBuffering ? 'animate-pulse' : ''}`}>
            {isBuffering ? 'BUFFERING' : bufferState}
          </span>
        </div>
        <div className="font-mono text-sm font-bold text-gray-50">
          {Number(bufferSeconds).toFixed(1)}s <span className="text-xs font-normal text-gray-500">/ {maxBuffer}s</span>
        </div>
      </div>

      <div
        className="well p-1.5"
        role="meter"
        aria-label="Playback buffer"
        aria-valuemin={0}
        aria-valuemax={maxBuffer}
        aria-valuenow={Number(bufferSeconds)}
      >
        <div className="flex gap-[3px]">
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span
              key={i}
              className={`h-4 flex-1 rounded-[2px] transition-colors duration-300 ${i < lit ? lampColor : 'bg-gray-800'}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-1 flex justify-between font-mono text-[10px] text-gray-500">
        <span>0s</span>
        <span>15s</span>
        <span>30s</span>
      </div>

      {isBuffering && (
        <div className="mt-2 animate-pulse text-center text-xs font-medium text-red-400">
          Buffering: waiting for data
        </div>
      )}
    </div>
  );
}

export default BufferBar;
