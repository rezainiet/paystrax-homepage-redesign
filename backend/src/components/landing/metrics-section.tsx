type CompanyMetric = {
  value: string;
  label: string;
  source?: { href: string; title: string };
};

export function MetricsSection({ metrics }: { metrics: readonly CompanyMetric[] }) {
  return (
    <section className="mh-proof" aria-label="PayStrax at a glance">
      <div className="mh-wrap mh-proof-inner">
        <p className="mh-kicker"><span />At a glance</p>
        <dl className="mh-proof-list">
          {metrics.map(({ value, label, source }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
              {source && <dd className="mh-proof-source"><a href={source.href}>{source.title}</a></dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
