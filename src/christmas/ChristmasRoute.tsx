import { useLocation } from "react-router-dom";
import { ChristmasExperience } from "./ChristmasExperience";
import { ChristmasUnavailable } from "./ChristmasUnavailable";
import { getGiftBySlug } from "./config/gifts";

export function ChristmasRoute() {
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\//, "");
  const gift = getGiftBySlug(slug);

  if (!gift) {
    return (
      <ChristmasUnavailable
        title="This gift could not be found"
        message="Please use the Christmas link that was sent to you."
      />
    );
  }

  if (!gift.isActive) {
    return (
      <ChristmasUnavailable
        title="This gift is not available yet"
        message="Please check back a little later."
      />
    );
  }

  return <ChristmasExperience gift={gift} />;
}

export function ChristmasCatchAll() {
  const { pathname } = useLocation();
  if (!pathname.startsWith("/christmas-2026-") && !pathname.startsWith("/christmas-2027-")) {
    return null;
  }

  return <ChristmasRoute />;
}
