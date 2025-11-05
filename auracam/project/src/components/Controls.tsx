import { Camera, Scan, Navigation, RotateCcw } from 'lucide-react';

export type AppMode = 'idle' | 'scanning' | 'guiding';

interface ControlsProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onReset: () => void;
}

export const Controls = ({ mode, onModeChange, onReset }: ControlsProps) => {
  return (
    <div className="absolute bottom-4 sm:bottom-8 left-0 right-0 flex justify-center items-center gap-2 sm:gap-4 px-2 sm:px-4">
      <button
        onClick={() => onModeChange(mode === 'scanning' ? 'idle' : 'scanning')}
        className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-full font-semibold transition-all shadow-lg text-xs sm:text-sm ${
          mode === 'scanning'
            ? 'bg-red-500 text-white'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        }`}
      >
        <Scan size={16} className="sm:w-5 sm:h-5" />
        <span className="hidden sm:inline">{mode === 'scanning' ? 'Stop Scan' : 'Start Scan'}</span>
        <span className="sm:hidden">{mode === 'scanning' ? 'Stop' : 'Scan'}</span>
      </button>

      <button
        onClick={() => onModeChange(mode === 'guiding' ? 'idle' : 'guiding')}
        disabled={mode === 'scanning'}
        className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-full font-semibold transition-all shadow-lg text-xs sm:text-sm ${
          mode === 'guiding'
            ? 'bg-red-500 text-white'
            : mode === 'scanning'
            ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
            : 'bg-green-500 text-white hover:bg-green-600'
        }`}
      >
        <Navigation size={16} className="sm:w-5 sm:h-5" />
        <span className="hidden sm:inline">{mode === 'guiding' ? 'Stop Guide' : 'Guide to Best Spot'}</span>
        <span className="sm:hidden">{mode === 'guiding' ? 'Stop' : 'Guide'}</span>
      </button>

      <button
        onClick={onReset}
        className="flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-full font-semibold bg-gray-700 text-white hover:bg-gray-800 transition-all shadow-lg text-xs sm:text-sm"
      >
        <RotateCcw size={16} className="sm:w-5 sm:h-5" />
        <span className="hidden sm:inline">Reset</span>
      </button>
    </div>
  );
};
