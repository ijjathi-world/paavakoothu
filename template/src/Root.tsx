import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import data from "./words.json";

export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.max(30, data.frames)} fps={30} width={1080} height={1920} />
);
