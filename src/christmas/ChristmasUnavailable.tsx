import { useChristmasChrome } from "./hooks/useChristmasChrome";
import "./christmas.css";

export function ChristmasUnavailable({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  useChristmasChrome(title);

  return (
    <div className="cx-root">
      <div className="cx-unavailable">
        <div>
          <p className="cx-kicker">Christmas 2026</p>
          <h1 className="cx-title">{title}</h1>
          <p className="cx-hint">{message}</p>
        </div>
      </div>
    </div>
  );
}
