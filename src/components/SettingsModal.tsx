import { useRef } from 'react';
import {
  Check,
  Download,
  Globe,
  HelpCircle,
  Moon,
  Palette,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import { DARK_PALETTES, LIGHT_PALETTES } from '../themes';
import type { Language, ThemeMode } from '../types';

interface SettingsModalProps {
  lang: Language;
  theme: ThemeMode;
  activePaletteId: string;
  onChangeLang: (lang: Language) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangePalette: (paletteId: string) => void;
  onReplayTutorial: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClose: () => void;
}

export function SettingsModal({
  lang,
  theme,
  activePaletteId,
  onChangeLang,
  onChangeTheme,
  onChangePalette,
  onReplayTutorial,
  onExportJson,
  onImportJson,
  onClose,
}: SettingsModalProps) {
  const t = UI_STRINGS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const palettes = theme === 'dark' ? DARK_PALETTES : LIGHT_PALETTES;

  return (
    <div
      id="settings-modal-backdrop"
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.settings}
    >
      {/* dir="ltr" permanently locks physical left/right layout so toggling Hebrew/English
          never flips buttons, toggles, or the top-right close button */}
      <div
        id="settings-modal-card"
        className="modal-card compact settings-fixed-modal"
        dir="ltr"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="settings-fixed-header">
          <h2 className="settings-centered-title">{t.settings}</h2>
          <button
            id="btn-close-settings"
            type="button"
            className="icon-btn settings-close-pinned"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body sleek-scroll">
          {/* 1. Language (always at the very top) */}
          <div className="modal-inner-box">
            <span
              className="field-label settings-section-label"
              dir={lang === 'he' ? 'rtl' : 'ltr'}
            >
              <Globe size={14} strokeWidth={2.2} />
              <span>{t.language}</span>
            </span>
            <div className="segmented-control">
              <button
                id="btn-lang-he"
                type="button"
                className={`segmented-btn ${lang === 'he' ? 'active' : ''}`}
                onClick={() => onChangeLang('he')}
              >
                <span>{t.hebrew}</span>
              </button>
              <button
                id="btn-lang-en"
                type="button"
                className={`segmented-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => onChangeLang('en')}
              >
                <span>{t.english}</span>
              </button>
            </div>
          </div>

          {/* 2. Appearance Mode (Dark / Light) */}
          <div className="modal-inner-box">
            <span
              className="field-label settings-section-label"
              dir={lang === 'he' ? 'rtl' : 'ltr'}
            >
              {theme === 'dark' ? (
                <Moon size={14} strokeWidth={2.2} />
              ) : (
                <Sun size={14} strokeWidth={2.2} />
              )}
              <span>{t.appearance}</span>
            </span>
            <div className="segmented-control">
              <button
                id="btn-theme-dark"
                type="button"
                className={`segmented-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => onChangeTheme('dark')}
              >
                <Moon size={15} strokeWidth={2.2} />
                <span>{t.darkMode}</span>
              </button>
              <button
                id="btn-theme-light"
                type="button"
                className={`segmented-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => onChangeTheme('light')}
              >
                <Sun size={15} strokeWidth={2.2} />
                <span>{t.lightMode}</span>
              </button>
            </div>
          </div>

          {/* 3. Dynamic Color Themes (strictly filtered to active mode) */}
          <div className="modal-inner-box">
            <span
              className="field-label settings-section-label"
              dir={lang === 'he' ? 'rtl' : 'ltr'}
            >
              <Palette size={14} strokeWidth={2.2} />
              <span>{t.colorsLabel}</span>
            </span>
            <div
              className={`palette-grid circles-only count-${palettes.length}`}
            >
              {palettes.map((palette) => {
                const isSelected = palette.id === activePaletteId;
                const label = lang === 'he' ? palette.nameHe : palette.nameEn;
                return (
                  <button
                    key={palette.id}
                    id={`btn-palette-${palette.id}`}
                    type="button"
                    className={`palette-circle-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => onChangePalette(palette.id)}
                    aria-label={label}
                    title={label}
                    aria-pressed={isSelected}
                  >
                    <span className="palette-dots" aria-hidden="true">
                      <span
                        className="palette-dot"
                        style={{ backgroundColor: palette.bg }}
                      />
                      <span
                        className="palette-dot"
                        style={{ backgroundColor: palette.card }}
                      />
                      <span
                        className="palette-dot"
                        style={{ backgroundColor: palette.accent }}
                      />
                    </span>
                    {isSelected && (
                      <span className="palette-active-badge" aria-hidden="true">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. App Tutorial Button */}
          <button
            id="btn-replay-tutorial"
            type="button"
            className="tutorial-replay-btn"
            onClick={onReplayTutorial}
          >
            <HelpCircle size={17} strokeWidth={2.2} />
            <span>{t.appTutorial}</span>
          </button>

          {/* 5. Data Backup & Restore (Export = UP arrow, Import = DOWN arrow) */}
          <div className="modal-inner-box">
            <span
              className="field-label settings-section-label"
              dir={lang === 'he' ? 'rtl' : 'ltr'}
            >
              <span>{t.backupTitle}</span>
            </span>
            <p
              className="hint-text"
              dir={lang === 'he' ? 'rtl' : 'ltr'}
              style={{ textAlign: lang === 'he' ? 'right' : 'left' }}
            >
              {t.backupSubtitle}
            </p>
            <div className="two-col">
              <button
                id="btn-export-json"
                type="button"
                className="backup-action-btn"
                onClick={onExportJson}
              >
                <span className="backup-btn-top">
                  <Upload size={16} strokeWidth={2.3} />
                  <span>{t.exportJson}</span>
                </span>
                <span className="backup-btn-sub">{t.exportSub}</span>
              </button>

              <button
                id="btn-import-json"
                type="button"
                className="backup-action-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <span className="backup-btn-top">
                  <Download size={16} strokeWidth={2.3} />
                  <span>{t.importJson}</span>
                </span>
                <span className="backup-btn-sub">{t.importSub}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportJson(file);
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
