export type Gift = {
  id: string;
  recipientName: string;
  senderName: string;
  routeSlug: string;
  giftImageUrl: string;
  giftImageAlt?: string;
  giftImageFrame?: "photo" | "stamp";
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
    id: "christmas-2026-jacob-farr",
    recipientName: "Jacob Farr",
    senderName: "Josh Farr",
    routeSlug: "christmas-2026-Jacob-Farr",
    giftImageUrl: "/christmas/photos/jacob-signature-stamp.png",
    giftImageAlt: "Jacob Farr custom signature stamp logo",
    giftImageFrame: "stamp",
    giftTitle: "A custom metal logo stamp",
    giftCaption:
      "For jewelry and leather, made from your signature. It is currently being commissioned and manufactured in Lisbon, Portugal, and should arrive in a few weeks.",
    personalMessage: PLACEHOLDER_MESSAGE,
    backgroundTheme: "christmas-2026",
    isActive: true,
    createdAt: "2026-12-19T00:00:00.000Z",
    updatedAt: "2026-12-22T00:00:00.000Z",
  },
  {
    id: "christmas-2026-dorotty-ortega",
    recipientName: "Dorotty Ortega",
    senderName: "Josh Farr",
    routeSlug: "christmas-2026-Dorotty-Ortega",
    giftImageUrl: "/christmas/photos/dorotty-day-spa.jpg",
    giftImageAlt: "Day spa facial treatment representing the gift card services",
    giftTitle: "A day spa gift card",
    personalMessage:
      "Merry Christmas Titi!\n\nSad we couldn't see you for Christmas this year but forever grateful to have you in my life. Got you a voucher for the area's best-rated day spa so you can treat yourself to a relaxing afternoon of self-care (your pick of their services) after you get back from all of your travels!\n\nI'll send the gift card via email later today!",
    backgroundTheme: "christmas-2026",
    isActive: true,
    createdAt: "2026-12-19T00:00:00.000Z",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "christmas-2026-ellie-capron",
    recipientName: "Ellie Capron",
    senderName: "Josh Farr",
    routeSlug: "christmas-2026-Ellie-Capron",
    giftImageUrl: "/christmas/photos/ellie-packing-cubes.jpg",
    giftImageAlt: "Open suitcase packed with teal packing cubes",
    giftTitle: "Packing cubes",
    personalMessage:
      "2027 is going to be a year full of fun adventures for both you and Jacob!\n\nWanted to make sure that you and your luggage are well taken care of during all your travels so I got you some packing cubes to help alleviate the stress of luggage.\n\nLooking forward to getting to know you more in Mexico next week.",
    backgroundTheme: "christmas-2026",
    isActive: true,
    createdAt: "2026-12-25T00:00:00.000Z",
    updatedAt: "2026-12-25T00:00:00.000Z",
  },
];

export function normalizeGiftSlug(slug: string): string {
  return slug.replace(/^christmas-2027-/, "christmas-2026-");
}

export function getGiftBySlug(slug: string): Gift | undefined {
  const normalized = normalizeGiftSlug(slug);
  return gifts.find((gift) => gift.routeSlug === normalized);
}

export function getGiftPath(gift: Gift): string {
  return `/${gift.routeSlug}`;
}

export function isChristmasSlug(pathname: string): boolean {
  const slug = pathname.replace(/^\//, "");
  return slug.startsWith("christmas-2026-") || slug.startsWith("christmas-2027-");
}
