import React from "react";
import { Composition } from "remotion";
import { ThaiMocha } from "./Video";
import { DURATION, FPS } from "./timeline";

export const Root: React.FC = () => (
  <Composition id="ThaiMocha" component={ThaiMocha} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
