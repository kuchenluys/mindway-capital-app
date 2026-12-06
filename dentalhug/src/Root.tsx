import { Composition } from "remotion";
import { durationOf, FPS, HEIGHT, PromoVertical, WIDTH } from "./PromoVertical";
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
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{ data: v }}
        />
      ))}
    </>
  );
};
