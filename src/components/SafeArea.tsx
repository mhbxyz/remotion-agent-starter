import type {ReactNode} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';

export const SafeArea = ({children}: {children: ReactNode}) => {
  const {width, height} = useVideoConfig();
  const inset = Math.round(Math.min(width, height) * 0.075);

  return <AbsoluteFill style={{padding: inset}}>{children}</AbsoluteFill>;
};
