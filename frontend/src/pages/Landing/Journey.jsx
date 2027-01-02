import { useReveal } from '../../hooks/useReveal';

const STEPS = [
  {
    n: '1',
    title: 'Register your account',
    description: 'Sign up with email and optionally add your phone number and city for tailored service lookup.',
  },
  {
    n: '2',
    title: 'Add each vehicle',
    description: 'Enter brand, model, year, and registration plate so documents and costs stay separated per car.',
  },
  {
    n: '3',
    title: 'File your records',
    description: 'Upload RC, insurance, PUC, and receipts once—preview originals and keep expiry dates visible.',
  },
  {
    n: '4',
    title: 'Track renewals & spend',
    description: 'Review your readiness score, upcoming alerts, and monthly maintenance totals at a glance.',
  },
];

const Journey = () => {
  const [sectionRef, visible] = useReveal();

  return (
    <section id="workflow" ref={sectionRef} className="bg-racing text-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className={`max-w-2xl mb-14 reveal ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Up and running in four steps.
          </h2>
          <p className="mt-3 text-base text-white/75 leading-relaxed">
            Move your paperwork out of gloveboxes and email threads into a clean, repeatable checklist.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {STEPS.map((s, idx) => (
            <li
              key={s.n}
              style={{ '--delay': `${idx * 70}ms` }}
              className={`border-t border-white/25 pt-5 flex flex-col gap-3 reveal ${visible ? 'is-visible' : ''}`}
            >
              <span className="font-heading text-2xl font-extrabold text-[#f2a922] tabular-nums">
                {s.n}
              </span>
              <h3 className="font-heading text-lg font-bold text-white">{s.title}</h3>
              <p className="text-sm leading-relaxed text-white/75">{s.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Journey;
