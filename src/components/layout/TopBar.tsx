import { Building2, ArrowLeft, Globe, Gauge } from 'lucide-react';
import { useLanguageStore, SPEED_CONFIG, type SpeedPreset } from '@/store/language-store';
import { useI18n } from '@/i18n';

interface TopBarProps {
  onBack?: () => void;
}

export function TopBar({ onBack }: TopBarProps) {
  const { lang, setLang, speedPreset, setSpeed } = useLanguageStore();
  const i18n = useI18n();
  const isZh = lang === 'zh';

  const speedOptions: { key: SpeedPreset; label: string }[] = [
    { key: 'slow', label: SPEED_CONFIG[lang].slow.label },
    { key: 'normal', label: SPEED_CONFIG[lang].normal.label },
    { key: 'fast', label: SPEED_CONFIG[lang].fast.label },
  ];

  const handleSpeedClick = () => {
    const keys: SpeedPreset[] = ['slow', 'normal', 'fast'];
    const idx = keys.indexOf(speedPreset);
    setSpeed(keys[(idx + 1) % 3]);
  };

  return (
    <div className="bg-primary h-12 flex items-center justify-between px-5 flex-shrink-0">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-white/70" />
          </button>
        )}
        <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
          <Building2 className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="text-sm font-semibold text-fg-inverse font-heading">
          {i18n.appTitle}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {/* Speed slider */}
        <button
          onClick={handleSpeedClick}
          className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/15 text-white/70 hover:text-white text-xs font-medium transition-colors cursor-pointer"
          title={isZh ? '语速调节' : 'Speed'}
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{SPEED_CONFIG[lang][speedPreset].label}</span>
        </button>

        <span className="text-xs text-white/50 font-body hidden sm:inline">
          {i18n.appSubtitle}
        </span>
        <button
          onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-white/70 hover:text-white text-xs font-medium transition-colors cursor-pointer"
          title={lang === 'zh' ? i18n.switchToEn : i18n.switchToZh}
        >
          <Globe className="w-3.5 h-3.5" />
          {lang === 'zh' ? i18n.switchToEn : i18n.switchToZh}
        </button>
      </div>
    </div>
  );
}
