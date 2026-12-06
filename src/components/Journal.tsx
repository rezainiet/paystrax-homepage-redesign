const STORIES = [
  {
    href: "/blog/a-clearer-checkout/",
    src: "/design/hd/blog-checkout.webp",
    eyebrow: "CHECKOUT",
    title: "The details that make a better checkout. ↗",
  },
  {
    href: "/blog/payment-webhooks-explained/",
    src: "/design/hd/blog-webhooks.webp",
    eyebrow: "ENGINEERING",
    title: "Keep your store in the loop. ↗",
  },
  {
    href: "/blog/store-integration-launch-checklist/",
    src: "/design/hd/blog-launch.webp",
    eyebrow: "GUIDES",
    title: "A thoughtful path to launch. ↗",
  },
];

export function Journal() {
  return (
    <section className="section journal-home">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">INSIDE PAYMENTS</p>
            <h2>A clearer perspective.</h2>
          </div>
          <a className="text-link" href="/blog/">
            Read the journal ↗
          </a>
        </div>
        <div className="story-grid">
          {STORIES.map((story) => (
            <a href={story.href} key={story.href}>
              <img
                src={story.src}
                width={600}
                height={360}
                loading="lazy"
                alt=""
              />
              <div>
                <p className="eyebrow">{story.eyebrow}</p>
                <h3>{story.title}</h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
