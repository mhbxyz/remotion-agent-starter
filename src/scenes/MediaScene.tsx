import {Video} from '@remotion/media';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import type {z} from 'zod';
import {SafeArea} from '../components/SafeArea';
import {fontFamily} from '../design/tokens';
import type {Asset, mediaSceneSchema} from '../timeline/schema';

type Props = z.infer<typeof mediaSceneSchema> & {asset: Asset};

export const MediaScene = ({
  asset,
  fit,
  trimBefore,
  muted,
  title,
  captions,
}: Props) => {
  const frame = useCurrentFrame();
  const caption = captions.find(
    (candidate) => frame >= candidate.startFrame && frame < candidate.endFrame,
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {asset.type === 'video' ? (
        <Video
          muted={muted}
          src={staticFile(asset.src)}
          trimBefore={trimBefore}
          objectFit={fit}
          style={{height: '100%', width: '100%'}}
        />
      ) : null}
      {asset.type === 'image' ? (
        <Img
          src={staticFile(asset.src)}
          style={{height: '100%', objectFit: fit, width: '100%'}}
        />
      ) : null}
      {title ? (
        <SafeArea>
          <div
            style={{
              alignItems: 'flex-start',
              display: 'flex',
              flex: 1,
              flexDirection: 'column',
              fontFamily,
              justifyContent: 'flex-end',
            }}
          >
            <div
              style={{
                background: 'rgba(8, 11, 18, 0.8)',
                color: '#fff',
                fontSize: 42,
                fontWeight: 700,
                padding: '18px 24px',
              }}
            >
              {title}
            </div>
          </div>
        </SafeArea>
      ) : null}
      {caption ? (
        <div
          style={{
            alignItems: 'center',
            bottom: '8%',
            display: 'flex',
            justifyContent: 'center',
            left: '8%',
            position: 'absolute',
            right: '8%',
          }}
        >
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.78)',
              borderRadius: 12,
              color: '#fff',
              fontFamily,
              fontSize: 38,
              fontWeight: 650,
              lineHeight: 1.2,
              padding: '12px 20px',
              textAlign: 'center',
            }}
          >
            {caption.text}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
