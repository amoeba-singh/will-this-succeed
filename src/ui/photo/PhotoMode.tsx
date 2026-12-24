import { useState } from 'react';
import { useBrand } from '@/config/useBrand';
import { formatClock, getWorldHours } from '@/core/clock';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { findStation } from '@/scenes/stationPicker/stationData';
import { stampProgress } from '@/ui/passport/passport';
import { toast } from '@/ui/dialogs/toasts';
import { photoFileName, stripHeight } from './photo';
import { drawPass, type PassText } from './passCard';
import { loadStats, pickHighlight } from './runStats';
import './photo.css';

function snap(caption: string | null): Promise<boolean> {
  const source = document.querySelector<HTMLCanvasElement>('.world-canvas canvas');
  if (!source || source.width === 0) return Promise.resolve(false);
  const strip = caption ? stripHeight(source.width) : 0;
  const out = document.createElement('canvas');
  out.width = source.width;
  out.height = source.height + strip;
  const g = out.getContext('2d');
  if (!g) return Promise.resolve(false);
  g.drawImage(source, 0, 0);
  if (caption) {
    g.fillStyle = '#12100d';
    g.fillRect(0, source.height, out.width, strip);
    g.fillStyle = '#f0c76a';
    g.font = `600 ${Math.round(strip * 0.42)}px sans-serif`;
    g.textBaseline = 'middle';
    g.fillText(caption, strip * 0.5, source.height + strip / 2);
  }
  return new Promise((resolve) => {
    out.toBlob((blob) => {
      if (!blob) return resolve(false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = photoFileName(new Date());
      a.click();
      URL.revokeObjectURL(url);
      resolve(true);
    }, 'image/png');
  });
}

function worldCanvas(): HTMLCanvasElement | null {
  const source = document.querySelector<HTMLCanvasElement>('.world-canvas canvas');
  return source && source.width > 0 && source.height > 0 ? source : null;
}

function passBlob(text: PassText): Promise<Blob | null> {
  const source = worldCanvas();
  if (!source) return Promise.resolve(null);
  const card = drawPass(source, text);
  return new Promise((resolve) => card.toBlob((b) => resolve(b), 'image/png'));
}

function download(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = photoFileName(new Date());
  a.click();
  URL.revokeObjectURL(url);
}

/** The only UI visible in photo mode. */
export function PhotoBar() {
  const { projectName } = useBrand();
  const scene = useGameStore((s) => s.scene);
  const floor = useGameStore((s) => s.floor);
  const setPhotoMode = useGameStore((s) => s.setPhotoMode);
  const homeStation = useGameStore((s) => s.homeStation);
  const stamps = useGameStore((s) => s.stamps);
  const [frame, setFrame] = useState(true);
  const [status, setStatus] = useState<'idle' | 'saved' | 'failed'>('idle');

  const place = scene === 'tower' ? t(`tower.floors.${floor ?? 'G'}`) : t(`ui.hud.here.${scene}`);
  const onSnap = async () => {
    const caption = frame
      ? t('ui.photo.caption', {
          project: projectName,
          place,
          time: formatClock(getWorldHours()),
        })
      : null;
    setStatus((await snap(caption)) ? 'saved' : 'failed');
  };

  const passText = (): PassText => {
    const station = findStation(homeStation);
    const progress = stampProgress(stamps);
    const hl = pickHighlight(loadStats());
    return {
      title: t('ui.photo.pass.title'),
      project: projectName,
      station: station
        ? t('ui.photo.pass.from', { station: station.name })
        : t('ui.photo.pass.fromNone'),
      line: station
        ? t('ui.photo.pass.line', { line: t(`journey.picker.lines.${station.line}`) })
        : t('ui.photo.pass.lineNone'),
      stamps: t('ui.photo.pass.stamps', { n: progress.have, total: progress.total }),
      stampsHave: progress.have,
      stampsTotal: progress.total,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      place,
      statLabel: t('ui.photo.pass.statLabel'),
      stat: t(`ui.photo.pass.stat.${hl.kind}`, hl.vars),
      footer: t('ui.photo.pass.footer'),
    };
  };
  const onPass = async () => {
    const blob = await passBlob(passText());
    if (!blob) return setStatus('failed');
    download(blob);
    toast(t('ui.photo.passSaved'), 'success');
    setStatus('saved');
  };
  const onCopy = async () => {
    const blob = await passBlob(passText());
    try {
      if (!blob || typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write)
        throw new Error('unsupported');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast(t('ui.photo.copied'), 'success');
    } catch {
      toast(t('ui.photo.copyFailed'));
    }
  };

  return (
    <div className="photo-bar" role="toolbar" aria-label={t('ui.hud.photo')}>
      <button type="button" className="photo-snap" onClick={() => void onSnap()}>
        {t('ui.photo.snap')}
      </button>
      <button type="button" onClick={() => void onPass()}>
        {t('ui.photo.snapPass')}
      </button>
      <button type="button" onClick={() => void onCopy()}>
        {t('ui.photo.copyPass')}
      </button>
      <label>
        <input type="checkbox" checked={frame} onChange={(e) => setFrame(e.target.checked)} />{' '}
        {t('ui.photo.frame')}
      </label>
      <button type="button" onClick={() => setPhotoMode(false)}>
        {t('ui.photo.exit')} <kbd>Esc</kbd>
      </button>
      <p role="status">
        {status === 'saved'
          ? t('ui.photo.saved')
          : status === 'failed'
            ? t('ui.photo.failed')
            : t('ui.photo.hint')}
      </p>
    </div>
  );
}
