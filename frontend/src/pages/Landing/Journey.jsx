const STEPS = [
  {
    step: '1',
    title: 'Create your account',
    description: 'Sign up with your email and add optional phone and city details for local service matching.',
  },
  {
    step: '2',
    title: 'Register your vehicles',
    description: 'Add each car’s brand, model, year, and registration number to organize records per vehicle.',
  },
  {
    step: '3',
    title: 'Upload documents',
    description: 'Save RC, insurance, PUC, and receipts once—keep expiry dates and originals easy to open.',
  },
  {
    step: '4',
    title: 'Stay ahead of renewals',
    description: 'Review your dashboard health chart, active reminders, and spending breakdown anytime.',
  },
];

const Journey = () => {
  return (
    <section id="workflow" className="bg-surface-container-lowest py-20 lg:py-24 border-b border-outline-variant/10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Four steps to get organized
          </h2>
          <p className="mt-3 text-base text-secondary">
            Set up your garage in a few minutes and stop digging through email threads for policy PDFs.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map(({ step, title, description }) => (
            <li
              key={step}
              className="rounded-xl border border-outline-variant/15 bg-surface-container p-6 flex flex-col gap-3"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 font-heading text-sm font-bold text-primary tabular-nums">
                {step}
              </span>
              <h3 className="font-heading text-lg font-semibold text-ink">{title}</h3>
              <p className="text-sm leading-relaxed text-secondary">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Journey;
