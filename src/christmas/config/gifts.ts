export type Gift = {
  id: string;
  recipientName: string;
  senderName: string;
  routeSlug: string;
  giftImageUrl: string;
  giftImageAlt?: string;
  giftTitle?: string;
  giftCaption?: string;
  personalMessage: string;
  backgroundTheme: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export const PLACEHOLDER_MESSAGE =
  "This Christmas message has not been configured yet.";

export const gifts: Gift[] = [
  {
    id: "christmas-2027-jacob-farr",
    recipientName: "Jacob Farr",
    senderName: "Josh Farr",
    routeSlug: "christmas-2027-Jacob-Farr",
    giftImageUrl: "/christmas/photos/jacob-signature-stamp.png",
    giftImageAlt: "Jacob Farr custom signature stamp logo",
    giftTitle: "A custom metal logo stamp",
    giftCaption:
      "For jewelry and leather, made from your signature. It is currently being commissioned and manufactured in Lisbon, Portugal, and should arrive in a few weeks.",
    personalMessage: PLACEHOLDER_MESSAGE,
    backgroundTheme: "christmas-2027",
    isActive: true,
    createdAt: "2026-12-19T00:00:00.000Z",
    updatedAt: "2026-12-22T00:00:00.000Z",
  },
  {
    id: "christmas-2027-dorotty-ortega",
    recipientName: "Dorotty Ortega",
    senderName: "Josh Farr",
    routeSlug: "christmas-2027-Dorotty-Ortega",
    giftImageUrl: "/christmas/photos/dorotty-placeholder.svg",
    personalMessage: PLACEHOLDER_MESSAGE,
    backgroundTheme: "christmas-2027",
    isActive: true,
    createdAt: "2026-12-19T00:00:00.000Z",
    updatedAt: "2026-12-19T00:00:00.000Z",
  },
];

export function getGiftBySlug(slug: string): Gift | undefined {
  return gifts.find((gift) => gift.routeSlug === slug);
}

export function getGiftPath(gift: Gift): string {
  return `/${gift.routeSlug}`;
}

export function isChristmasSlug(pathname: string): boolean {
  return pathname.replace(/^\//, "").startsWith("christmas-2027-");
}
