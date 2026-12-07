import { useMetrics } from '../hooks/useMetrics';
import VideoPlayer from '../components/VideoPlayer/VideoPlayer';
import AddVideo from '../components/AddVideo/AddVideo';
import QualityIndicator from '../components/QualityIndicator/QualityIndicator';
import BufferBar from '../components/BufferMonitor/BufferBar';
import DecisionLog from '../components/Analytics/DecisionLog';
import Card from '../components/common/Card';
import { Repeat, Pin } from 'lucide-react';
import { api } from '../services/api';
import { useEffect, useState } from 'react';

export default function VideoPlayerPage() {
  const { streamStatus, bufferStatus } = useMetrics();
  const [decisions, setDecisions] = useState([]);
  const [source, setSource] = useState(null);

  useEffect(() => {
    const fetchDecisions = async () => {
      try {
        const data = await api.getDecisions();
        if (Array.isArray(data)) setDecisions(data);
      } catch (e) {}
    };
    const interval = setInterval(fetchDecisions, 2000);
    fetchDecisions();
    return () => clearInterval(interval);
  }, []);

  const handleModeChange = async (mode) => {
    await api.setStreamMode(mode, mode === 'fixed' ? streamStatus.current_quality : null);
  };

  const handleQualityChange = async (quality) => {
    await api.setStreamMode('fixed', quality);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Main video area */}
      <div className="space-y-4 xl:col-span-2">
        <VideoPlayer
          currentQuality={streamStatus.current_quality}
          isBuffering={bufferStatus.is_buffering}
          bufferLevel={bufferStatus.buffer_seconds}
          mode={streamStatus.mode}
          onModeChange={handleModeChange}
          onQualityChange={handleQualityChange}
          source={source}
          onSourceReset={() => setSource(null)}
        />

        <AddVideo source={source} onLoad={setSource} onReset={() => setSource(null)} />

        {/* Mode selector */}
        <Card title="Stream Mode">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleModeChange('adaptive')}
              className={`keycap flex flex-1 items-center justify-center gap-2 py-3 text-sm ${
                streamStatus.mode === 'adaptive' ? 'keycap-active' : 'text-gray-300'
              }`}
            >
              <Repeat size={16} aria-hidden="true" />
              Adaptive bitrate (ABR)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('fixed')}
              className={`keycap flex flex-1 items-center justify-center gap-2 py-3 text-sm ${
                streamStatus.mode === 'fixed' ? 'keycap-active' : 'text-gray-300'
              }`}
            >
              <Pin size={16} aria-hidden="true" />
              Fixed quality
            </button>
          </div>
          {streamStatus.mode === 'fixed' && (
            <div className="mt-3 flex gap-2">
              {['360p', '480p', '720p', '1080p'].map((q) => (
                <button
                  type="button"
                  key={q}
                  onClick={() => handleQualityChange(q)}
                  className={`keycap flex-1 py-2 text-xs ${
                    streamStatus.current_quality === q ? 'keycap-active' : 'text-gray-300'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Side panel */}
      <div className="space-y-4">
        <Card>
          <QualityIndicator
            quality={streamStatus.current_quality}
            mode={streamStatus.mode}
            bitrate={streamStatus.current_bitrate_mbps}
          />
        </Card>

        <Card title="Buffer Monitor">
          <BufferBar
            bufferSeconds={bufferStatus.buffer_seconds}
            bufferState={bufferStatus.buffer_state}
            isBuffering={bufferStatus.is_buffering}
          />
        </Card>

        <Card title="Recent Quality Decisions">
          <DecisionLog decisions={decisions.slice(-8)} compact />
        </Card>
      </div>
    </div>
  );
}
