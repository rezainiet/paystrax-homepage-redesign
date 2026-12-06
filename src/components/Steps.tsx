const STEPS = [
  {
    index: "01",
    title: "Apply",
    description: "Tell us about your business and payment needs.",
  },
  {
    index: "02",
    title: "KYC",
    description: "Complete your business and document review.",
  },
  {
    index: "03",
    title: "Get set up",
    description: "Agree your terms and configure your integration.",
  },
  {
    index: "04",
    title: "Start processing",
    description: "Launch your payment experience with our team.",
  },
];

export function Steps() {
  return (
    <section className="section">
      <div className="container">
        <p className="eyebrow">A CLEAR PATH FORWARD</p>
        <h2>Get started in four simple steps.</h2>
        <div className="steps">
          {STEPS.map((step) => (
            <div key={step.index}>
              <span className="step-index">{step.index}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
