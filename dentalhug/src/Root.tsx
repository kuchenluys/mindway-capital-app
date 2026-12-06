import { Composition } from "remotion";
import { durationOf, FPS, PromoVertical, sizeOf } from "./PromoVertical";
import { VIDEOS } from "./videos";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {VIDEOS.map((v) => (
        <Composition
          key={v.id}
          id={v.id}
          component={PromoVertical}
          durationInFrames={durationOf(v)}
          fps={FPS}
          {...sizeOf(v)}
          defaultProps={{ data: v }}
        />
      ))}
    </>
  );
};
