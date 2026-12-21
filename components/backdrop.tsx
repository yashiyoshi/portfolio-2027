import { Spotlight } from "./spotlight";

export function Backdrop() {
  return (
    <div aria-hidden="true" className="backdrop">
      <div className="backdrop-grid" />
      <Spotlight />
      <div className="backdrop-grain" />
    </div>
  );
}
