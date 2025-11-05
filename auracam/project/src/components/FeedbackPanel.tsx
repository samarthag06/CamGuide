import { ImageQualityScore } from '../utils/imageAnalysis';
import { PostureFeedback } from '../utils/poseAnalysis';
import { AppMode } from './Controls';
import { OrientationData } from '../hooks/useDeviceOrientation';

interface FeedbackPanelProps {
  mode: AppMode;
  qualityScore: ImageQualityScore | null;
  postureFeedback: PostureFeedback | null;
  scanProgress: number;
  isScanning: boolean;
  orientation: OrientationData;
}

export const FeedbackPanel = ({
  mode,
  qualityScore,
  postureFeedback,
  scanProgress,
  isScanning,
  orientation
}: FeedbackPanelProps) => {
  return (
    <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-4 pointer-events-none">
      <div className="bg-black/70 backdrop-blur-md rounded-xl sm:rounded-2xl p-2 sm:p-4 text-white shadow-2xl">
        <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
          <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500 animate-pulse" />
          <h2 className="text-sm sm:text-lg font-bold">AuraCam Assistant</h2>
        </div>

        {mode === 'scanning' && (
          <div className="mb-3 sm:mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs sm:text-sm font-medium">Scanning Environment...</span>
              <span className="text-xs sm:text-sm font-mono">{scanProgress}%</span>
            </div>
            <div className="w-full h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300"
                style={{ width: `${scanProgress}%` }}
              />
            </div>
            <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-blue-500/20 rounded-lg border border-blue-500/30">
              <p className="text-xs sm:text-sm text-blue-200 font-medium mb-1 sm:mb-2">📱 Instructions:</p>
              <p className="text-xs text-blue-100 leading-relaxed">
                Slowly move your phone around in a hemisphere pattern. 
                Pan left, right, up, down to scan the environment. 
                The app will find the best lighting and composition!
              </p>
            </div>
          </div>
        )}

        {qualityScore && (
          <div className="mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold mb-2 text-blue-300">Environment Quality</h3>
            <div className="grid grid-cols-2 gap-1 sm:gap-2 text-xs">
              <QualityMetric label="Brightness" value={qualityScore.brightness} />
              <QualityMetric label="Contrast" value={qualityScore.contrast} />
              <QualityMetric label="Clarity" value={qualityScore.clipping} />
              <QualityMetric label="Sharpness" value={qualityScore.sharpness} />
            </div>
            <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-600">
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-semibold">Overall Score</span>
                <span className={`text-sm sm:text-lg font-bold ${getScoreColor(qualityScore.overall)}`}>
                  {qualityScore.overall}/100
                </span>
              </div>
            </div>
          </div>
        )}

        {postureFeedback && mode !== 'scanning' && (
          <div>
            <h3 className="text-xs sm:text-sm font-semibold mb-2 text-green-300">Posture Guidance</h3>
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="flex items-start gap-1 sm:gap-2">
                <span className="text-gray-400">•</span>
                <span>{postureFeedback.shoulderLevel}</span>
              </div>
              <div className="flex items-start gap-1 sm:gap-2">
                <span className="text-gray-400">•</span>
                <span>{postureFeedback.spinePosture}</span>
              </div>
              <div className="flex items-start gap-1 sm:gap-2">
                <span className="text-gray-400">•</span>
                <span>{postureFeedback.headTilt}</span>
              </div>
            </div>
            <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-600">
              <p className={`text-xs sm:text-sm font-semibold ${
                postureFeedback.overall === 'Perfect posture!' ? 'text-green-400' : 'text-yellow-400'
              }`}>
                {postureFeedback.overall}
              </p>
            </div>
          </div>
        )}


        {/* IMU Data Display */}
        {(mode === 'scanning' || mode === 'guiding') && (
          <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-600">
            <h3 className="text-xs sm:text-sm font-semibold mb-2 text-purple-300">📱 Device Orientation</h3>
            <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
              <div className="bg-gray-800/50 rounded-lg p-1.5 sm:p-2 text-center">
                <div className="text-gray-400 text-xs mb-1">Yaw (α)</div>
                <div className="text-white font-mono text-xs sm:text-sm">
                  {orientation.alpha !== null ? `${Math.round(orientation.alpha)}°` : 'N/A'}
                </div>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-1.5 sm:p-2 text-center">
                <div className="text-gray-400 text-xs mb-1">Pitch (β)</div>
                <div className="text-white font-mono text-xs sm:text-sm">
                  {orientation.beta !== null ? `${Math.round(orientation.beta)}°` : 'N/A'}
                </div>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-1.5 sm:p-2 text-center">
                <div className="text-gray-400 text-xs mb-1">Roll (γ)</div>
                <div className="text-white font-mono text-xs sm:text-sm">
                  {orientation.gamma !== null ? `${Math.round(orientation.gamma)}°` : 'N/A'}
                </div>
              </div>
            </div>
            <div className="mt-1 sm:mt-2 text-xs text-gray-400 text-center">
              {mode === 'scanning' ? 'Move phone to scan different angles' : 'Follow arrows to align orientation'}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

const QualityMetric = ({ label, value }: { label: string; value: number }) => (
  <div className="bg-gray-800/50 rounded-lg p-1.5 sm:p-2">
    <div className="text-gray-400 text-xs mb-1">{label}</div>
    <div className="flex items-center gap-1 sm:gap-2">
      <div className="flex-1 h-1 sm:h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${getScoreGradient(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs font-mono w-6 sm:w-8 text-right">{value}</span>
    </div>
  </div>
);

const getScoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-yellow-400';
  return 'text-red-400';
};

const getScoreGradient = (score: number): string => {
  if (score >= 80) return 'bg-gradient-to-r from-green-500 to-green-400';
  if (score >= 60) return 'bg-gradient-to-r from-yellow-500 to-yellow-400';
  return 'bg-gradient-to-r from-red-500 to-red-400';
};
