export function CssGiftFallback({
  recipientName,
  opened,
}: {
  recipientName: string;
  opened: boolean;
}) {
  return (
    <div className="cx-fallback-gift" aria-hidden="true">
      <div className={`cx-fallback-lid${opened ? " open" : ""}`} />
      <div className="cx-fallback-box" />
      <div className="cx-fallback-bow" />
      <p className="cx-hint" style={{ marginTop: "16.5rem" }}>
        TO: {recipientName}
        <br />
        FROM: Josh
      </p>
    </div>
  );
}
