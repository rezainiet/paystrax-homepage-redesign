export function TapToPay() {
  return (
    <section className="tap-feature">
      <img
        src="/design/tap.webp"
        alt="A customer presenting a contactless card to a smartphone"
        width={1536}
        height={1024}
        loading="lazy"
      />
      <div className="container">
        <p className="eyebrow">IN-PERSON PAYMENTS</p>
        <h2>
          Tap to Pay.
          <br />
          Business, wherever you are.
        </h2>
        <p>
          Explore phone-based contactless payments for your counter,
          appointments and on-the-go sales.
        </p>
        <a className="button white" href="/solutions/tap-to-pay/">
          Explore Tap to Pay ↗
        </a>
        <small>Device and market compatibility confirmed with our team.</small>
      </div>
    </section>
  );
}
