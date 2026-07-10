import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {z} from 'zod';
import {SafeArea} from '../components/SafeArea';
import {fontFamily, themes} from '../design/tokens';
import type {quoteSceneSchema} from '../timeline/schema';

type Props = z.infer<typeof quoteSceneSchema> & {theme: keyof typeof themes};

export const QuoteScene = ({quote, attribution, theme}: Props) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const colors = themes[theme];
  const progress = spring({frame, fps, config: {damping: 200}});

  return (
    <AbsoluteFill
      style={{backgroundColor: colors.background, color: colors.foreground}}
    >
      <SafeArea>
        <div
          style={{
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            justifyContent: 'center',
            fontFamily,
            opacity: progress,
            transform: `scale(${0.97 + progress * 0.03})`,
          }}
        >
          <div
            style={{
              color: colors.accent,
              fontSize: width * 0.09,
              lineHeight: 0.5,
            }}
          >
            “
          </div>
          <div
            style={{
              fontSize: Math.max(42, width * 0.052),
              fontWeight: 650,
              letterSpacing: '-0.035em',
              lineHeight: 1.08,
              maxWidth: '90%',
            }}
          >
            {quote}
          </div>
          {attribution ? (
            <div
              style={{
                color: colors.muted,
                fontSize: Math.max(24, width * 0.02),
                marginTop: 42,
              }}
            >
              {attribution}
            </div>
          ) : null}
        </div>
      </SafeArea>
    </AbsoluteFill>
  );
};
