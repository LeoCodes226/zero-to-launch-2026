import { ArrowRight } from 'lucide-react';
import { NUMBERED_FEATURES, ROADMAP_ITEMS } from '../domain/features.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';

export function FeaturesPage() {
  const { navigate } = useWorkspace();

  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Public Verification Catalog · No Login or External Credentials Required
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
          Numbered Feature Claims (01–12)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Every numbered claim below corresponds to a working, testable capability implemented inside this application. Planned or limited enterprise features are separated below in the unnumbered roadmap.
        </p>
      </div>

      <div className="grid gap-4">
        {NUMBERED_FEATURES.map((feat) => (
          <article
            key={feat.number}
            className="p-5 sm:p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {feat.number}. {feat.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  {feat.summary}
                </p>
              </div>
              <button
                onClick={() => navigate(feat.route)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                Test Feature
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-5 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Verification Steps
                </div>
                <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                  {feat.verificationSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
              <div>
                <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Expected Observable Result
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.expectedResult}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Honest Limitations
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.limitations}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Unnumbered Roadmap */}
      <section className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Unnumbered Planned Roadmap (Not Included in Testable Claims)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Capabilities scoped for subsequent production releases beyond this zero-credential demo.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {ROADMAP_ITEMS.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-lg bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-xs"
            >
              <div className="font-semibold text-slate-900 dark:text-white">
                {item.title} <span className="font-normal text-slate-500">· {item.phase}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
