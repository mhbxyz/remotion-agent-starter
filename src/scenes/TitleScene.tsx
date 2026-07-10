import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {z} from 'zod';
import {SafeArea} from '../components/SafeArea';
import {fontFamily, themes} from '../design/tokens';
import type {titleSceneSchema} from '../timeline/schema';

type Props = z.infer<typeof titleSceneSchema> & {theme: keyof typeof themes};

export const TitleScene = ({
  eyebrow,
  title,
  subtitle,
  accentColor,
  theme,
}: Props) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const colors = themes[theme];
  const entrance = interpolate(frame, [0, fps * 0.65], [28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(frame, [0, fps * 0.45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{backgroundColor: colors.background, color: colors.foreground}}
    >
      <div
        style={{
          position: 'absolute',
          width: width * 0.38,
          height: width * 0.38,
          borderRadius: '50%',
          background: accentColor ?? colors.accent,
          filter: 'blur(100px)',
          opacity: 0.2,
          right: -width * 0.08,
          top: -width * 0.15,
        }}
      />
      <SafeArea>
        <div
          style={{
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            justifyContent: 'center',
            fontFamily,
            opacity,
            transform: `translateY(${entrance}px)`,
          }}
        >
          {eyebrow ? (
            <div
              style={{
                color: accentColor ?? colors.accent,
                fontSize: Math.max(22, width * 0.018),
                fontWeight: 700,
                letterSpacing: '0.18em',
                marginBottom: 28,
                textTransform: 'uppercase',
              }}
            >
              {eyebrow}
            </div>
          ) : null}
          <div
            style={{
              fontSize: Math.max(58, width * 0.075),
              fontWeight: 800,
              letterSpacing: '-0.055em',
              lineHeight: 0.95,
              maxWidth: '92%',
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                color: colors.muted,
                fontSize: Math.max(26, width * 0.026),
                lineHeight: 1.3,
                marginTop: 36,
                maxWidth: '72%',
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      </SafeArea>
    </AbsoluteFill>
  );
};
