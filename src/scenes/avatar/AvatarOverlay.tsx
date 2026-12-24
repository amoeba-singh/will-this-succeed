import { useState } from 'react';
import { t } from '@/core/copy';
import { goToScene } from '@/core/sceneManager';
import { useGameStore } from '@/core/store';
import {
  ACCESSORY_KEYS,
  BODIES,
  HAIR_COLORS,
  HAIR_STYLES,
  LANYARD_COLORS,
  OUTFITS,
  SKIN_TONES,
  randomAvatar,
} from './catalog';
import './avatar.css';

/** Avatar creator panel. Every change updates the 3D preview live and is saved automatically. */
export default function AvatarOverlay() {
  const avatar = useGameStore((s) => s.avatar);
  const setAvatar = useGameStore((s) => s.setAvatar);
  const transitioning = useGameStore((s) => s.transitioning);
  const [title] = useState(() => t('journey.avatar.title'));

  const patch = (change: Partial<typeof avatar>) => setAvatar({ ...avatar, ...change });

  return (
    <main className="avatar-ui">
      <button
        type="button"
        className="avatar-back"
        disabled={transitioning}
        onClick={() => void goToScene('stationPicker')}
      >
        {t('journey.avatar.back')}
      </button>

      <section className="avatar-panel" aria-labelledby="avatar-title">
        <h1 id="avatar-title" className="avatar-title">
          {title}
        </h1>
        <p className="avatar-sub">{t('journey.avatar.sub')}</p>

        <div className="avatar-scroll">
          <Group label={t('journey.avatar.sections.outfit')}>
            {OUTFITS.map((o, i) => (
              <Chip
                key={o.key}
                selected={avatar.outfit === o.key}
                onClick={() => patch({ outfit: o.key })}
                autoFocus={i === 0}
              >
                {t(`journey.avatar.outfit.${o.key}`)}
              </Chip>
            ))}
          </Group>

          <Group label={t('journey.avatar.sections.hairStyle')}>
            {HAIR_STYLES.map((h, i) => (
              <Chip
                key={h.key}
                selected={avatar.hairStyle === i}
                onClick={() => patch({ hairStyle: i })}
              >
                {t(`journey.avatar.hair.${h.key}`)}
              </Chip>
            ))}
          </Group>

          <Group label={t('journey.avatar.sections.hairColor')}>
            {HAIR_COLORS.map((c, i) => (
              <Swatch
                key={c}
                color={c}
                selected={avatar.hairColor === i}
                onClick={() => patch({ hairColor: i })}
              />
            ))}
          </Group>

          <Group label={t('journey.avatar.sections.skin')}>
            {SKIN_TONES.map((c, i) => (
              <Swatch
                key={c}
                color={c}
                selected={avatar.skin === i}
                onClick={() => patch({ skin: i })}
              />
            ))}
          </Group>

          <Group label={t('journey.avatar.sections.body')}>
            {BODIES.map((b, i) => (
              <Chip key={b.key} selected={avatar.body === i} onClick={() => patch({ body: i })}>
                {t(`journey.avatar.body.${b.key}`)}
              </Chip>
            ))}
          </Group>

          <Group label={t('journey.avatar.sections.lanyard')}>
            {LANYARD_COLORS.map((c) => (
              <Swatch
                key={c}
                color={c}
                selected={avatar.lanyard === c}
                onClick={() => patch({ lanyard: c })}
              />
            ))}
          </Group>

          <Group label={t('journey.avatar.sections.extras')}>
            {ACCESSORY_KEYS.map((k) => (
              <Chip
                key={k}
                selected={avatar.accessories[k]}
                onClick={() =>
                  patch({ accessories: { ...avatar.accessories, [k]: !avatar.accessories[k] } })
                }
              >
                {t(`journey.avatar.accessory.${k}`)}
              </Chip>
            ))}
          </Group>
        </div>

        <div className="avatar-actions">
          <button
            type="button"
            className="avatar-cta"
            disabled={transitioning}
            onClick={() => void goToScene('platform')}
          >
            {t('journey.avatar.confirm')}
            <span aria-hidden="true">→</span>
          </button>
          <button type="button" className="avatar-random" onClick={() => setAvatar(randomAvatar())}>
            {t('journey.avatar.randomise')}
          </button>
        </div>
      </section>
      <p className="avatar-drag">{t('journey.avatar.drag')}</p>
    </main>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="avatar-group">
      <legend>{label}</legend>
      <div className="avatar-options">{children}</div>
    </fieldset>
  );
}

function Chip({
  selected,
  onClick,
  children,
  autoFocus,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  autoFocus?: boolean;
}) {
  return (
    <button
      type="button"
      className="avatar-chip"
      aria-pressed={selected}
      onClick={onClick}
      autoFocus={autoFocus}
    >
      {children}
    </button>
  );
}

function Swatch({
  color,
  selected,
  onClick,
}: {
  color: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="avatar-swatch"
      aria-pressed={selected}
      aria-label={color}
      style={{ background: color }}
      onClick={onClick}
    />
  );
}
