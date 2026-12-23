import { motion } from "framer-motion";
import { PLACEHOLDER_MESSAGE, type Gift } from "../config/gifts";

export function GiftReveal({
  gift,
  reducedMotion,
  onReplay,
}: {
  gift: Gift;
  reducedMotion: boolean;
  onReplay: () => void;
}) {
  const showPersonalMessage = gift.personalMessage !== PLACEHOLDER_MESSAGE;
  const messageParagraphs = showPersonalMessage
    ? gift.personalMessage
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : [];

  return (
    <motion.div
      className="cx-reveal"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.6 }}
    >
      <motion.div
        className={`cx-photo-frame${gift.giftImageFrame === "stamp" ? " cx-photo-frame-stamp" : ""}`}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.7, ease: "easeOut" }}
      >
        <img
          src={gift.giftImageUrl}
          alt={gift.giftImageAlt ?? `Gift for ${gift.recipientName}`}
        />
      </motion.div>
      <motion.div
        className="cx-message"
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reducedMotion ? 0 : 0.25, duration: reducedMotion ? 0 : 0.55 }}
      >
        {gift.giftTitle && <p className="cx-gift-title">{gift.giftTitle}</p>}
        {gift.giftCaption && <p className="cx-gift-caption">{gift.giftCaption}</p>}
        {messageParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="cx-merry">Merry Christmas!</p>
        <p className="cx-signoff">love, Josh</p>
        <div className="cx-actions" style={{ marginTop: "0.85rem" }}>
          <button type="button" className="cx-btn cx-btn-secondary" onClick={onReplay}>
            Replay unboxing
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
