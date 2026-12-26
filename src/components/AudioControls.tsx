import { setAudioSetting, toggleMasterSound, triggerHaptic, useAudioSettings } from '../lib/audio';
import { IconMusic, IconSoundOff, IconSoundOn, IconVibrate } from './Icons';

/** Compact one-tap master mute switch used in top navigation bars. */
export function AudioButton({ className = '' }: { className?: string }) {
  const s = useAudioSettings();
  const on = s.music || s.sfx;
  return (
    <button
      type="button"
      className={`icon-btn icon-btn--glass audio-btn ${on ? 'is-on' : ''} ${className}`}
      data-sfx="none"
      onClick={() => {
        toggleMasterSound();
      }}
      aria-label={on ? 'Mute music and sound effects' : 'Unmute music and sound effects'}
      aria-pressed={on}
      title={on ? 'Music + SFX on' : 'Muted'}
    >
      {on ? <IconSoundOn size={20} /> : <IconSoundOff size={20} />}
      {s.music && (
        <span className="audio-btn__notes" aria-hidden>
          <i>♪</i>
          <i>♫</i>
        </span>
      )}
    </button>
  );
}

/** Three independent switches for the settings dialogs. */
export function AudioSettings({ className = '' }: { className?: string }) {
  const s = useAudioSettings();
  const toggle = (key: 'music' | 'sfx' | 'haptics') => {
    setAudioSetting(key, !s[key]);
    triggerHaptic(10);
  };
  return (
    <div className={`audio-settings ${className}`} role="group" aria-label="Sound and feel settings">
      <button
        type="button"
        className={`audio-toggle ${s.music ? 'is-on' : ''}`}
        data-sfx="none"
        onClick={() => toggle('music')}
        aria-pressed={s.music}
      >
        <span className="audio-toggle__icon">
          <IconMusic size={17} />
        </span>
        <span className="audio-toggle__label">Music</span>
        <span className="audio-toggle__state">{s.music ? 'On' : 'Off'}</span>
      </button>
      <button
        type="button"
        className={`audio-toggle ${s.sfx ? 'is-on' : ''}`}
        data-sfx="none"
        onClick={() => toggle('sfx')}
        aria-pressed={s.sfx}
      >
        <span className="audio-toggle__icon">
          {s.sfx ? <IconSoundOn size={17} /> : <IconSoundOff size={17} />}
        </span>
        <span className="audio-toggle__label">SFX</span>
        <span className="audio-toggle__state">{s.sfx ? 'On' : 'Off'}</span>
      </button>
      <button
        type="button"
        className={`audio-toggle ${s.haptics ? 'is-on' : ''}`}
        data-sfx="none"
        onClick={() => toggle('haptics')}
        aria-pressed={s.haptics}
      >
        <span className="audio-toggle__icon">
          <IconVibrate size={17} />
        </span>
        <span className="audio-toggle__label">Haptics</span>
        <span className="audio-toggle__state">{s.haptics ? 'On' : 'Off'}</span>
      </button>
    </div>
  );
}
