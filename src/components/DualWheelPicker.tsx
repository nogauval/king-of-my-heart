import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

export interface WheelOption {
  value: number;
  label: string;
}

interface DualWheelPickerProps {
  title: string;
  minLabel: string;
  maxLabel: string;
  doneLabel: string;
  options: WheelOption[];
  minValue: number;
  maxValue: number;
  onChange: (min: number, max: number) => void;
  onClose: () => void;
}

const ITEM_HEIGHT = 38;

function WheelColumn({
  label,
  options,
  value,
  onSelect,
  idPrefix,
}: {
  label: string;
  options: WheelOption[];
  value: number;
  onSelect: (val: number) => void;
  idPrefix: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const programmaticRef = useRef(false);

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  // Sync scroll position when value changes externally (e.g. clamping or initial mount)
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const targetTop = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      programmaticRef.current = true;
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
      const t = window.setTimeout(() => {
        programmaticRef.current = false;
      }, 280);
      return () => window.clearTimeout(t);
    }
  }, [selectedIndex]);

  // Snap instantly on first mount without smooth drift
  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = selectedIndex * ITEM_HEIGHT;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    if (programmaticRef.current) return;
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      const el = listRef.current;
      if (!el) return;
      const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(options.length - 1, idx));
      const picked = options[clamped];
      if (picked && picked.value !== value) {
        onSelect(picked.value);
      }
    }, 80);
  };

  const handleTapOption = (idx: number, val: number) => {
    const el = listRef.current;
    if (el) {
      programmaticRef.current = true;
      el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
      window.setTimeout(() => {
        programmaticRef.current = false;
      }, 280);
    }
    onSelect(val);
  };

  return (
    <div className="wheel-col">
      <span className="wheel-col-label">{label}</span>
      <div className="wheel-viewport">
        <div className="wheel-highlight-band" aria-hidden="true" />
        <div
          ref={listRef}
          className="wheel-scroller"
          onScroll={handleScroll}
          role="listbox"
          aria-label={label}
        >
          {/* Top & bottom spacer padding so first & last items snap to center */}
          <div className="wheel-spacer" aria-hidden="true" />
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                id={`${idPrefix}-${opt.value}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`wheel-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleTapOption(idx, opt.value)}
              >
                {opt.label}
              </button>
            );
          })}
          <div className="wheel-spacer" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export function DualWheelPicker({
  title,
  minLabel,
  maxLabel,
  doneLabel,
  options,
  minValue,
  maxValue,
  onChange,
  onClose,
}: DualWheelPickerProps) {
  const handleMinChange = (nextMin: number) => {
    const nextMax = nextMin > maxValue ? nextMin : maxValue;
    onChange(nextMin, nextMax);
  };

  const handleMaxChange = (nextMax: number) => {
    const nextMin = nextMax < minValue ? nextMax : minValue;
    onChange(nextMin, nextMax);
  };

  return (
    <div
      id="dual-wheel-backdrop"
      className="wheel-sheet-backdrop"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        id="dual-wheel-sheet"
        className="wheel-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wheel-sheet-header">
          <h3 className="wheel-sheet-title">{title}</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={doneLabel}
          >
            <X size={17} />
          </button>
        </div>

        <div className="wheel-columns-pair">
          <WheelColumn
            label={minLabel}
            options={options}
            value={minValue}
            onSelect={handleMinChange}
            idPrefix="wheel-min"
          />
          <WheelColumn
            label={maxLabel}
            options={options}
            value={maxValue}
            onSelect={handleMaxChange}
            idPrefix="wheel-max"
          />
        </div>

        <button
          id="btn-wheel-done"
          type="button"
          className="primary-btn"
          onClick={onClose}
        >
          <Check size={17} strokeWidth={2.5} />
          <span>{doneLabel}</span>
        </button>
      </div>
    </div>
  );
}
