import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Shell from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { INTERVIEW_QUESTIONS, COMPANIES, KINDS } from "@/data/interview";

export default function Interview() {
  const [company, setCompany] = useState<string>("All");
  const [kind, setKind] = useState<string>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      if (company !== "All" && !item.asked.includes(company)) return false;
      if (kind !== "all" && item.kind !== kind) return false;
      if (needle && !(`${item.title} ${item.prompt}`.toLowerCase().includes(needle))) return false;
      return true;
    });
  }, [company, kind, q]);

  return (
    <Shell>
      <section className="max-w-5xl mx-auto pt-6">
        <div className="chip mb-4">Interview vault</div>
        <h1 className="text-4xl md:text-5xl font-display text-glow-white">Company-wise interview prep</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl">
          Real question patterns from top engineering interviews — DSA, system design, core CS and behavioural —
          each with the approach an interviewer actually wants to hear.
        </p>

        <div className="glass rounded-2xl p-4 mt-8 space-y-4">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search questions…"
            aria-label="Search interview questions"
          />
          <div className="flex flex-wrap gap-2">
            {["All", ...COMPANIES].map((c) => (
              <button
                key={c}
                onClick={() => setCompany(c)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  company === c
                    ? "bg-primary text-primary-foreground border-transparent"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {[{ id: "all", label: "All types" }, ...KINDS].map((k) => (
              <button
                key={k.id}
                onClick={() => setKind(k.id)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  kind === k.id
                    ? "bg-secondary text-foreground border-transparent"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-5">{list.length} question{list.length === 1 ? "" : "s"}</p>

        <div className="mt-3 space-y-3 pb-10">
          {list.map((item, i) => {
            const isOpen = open === item.id;
            return (
              <article
                key={item.id}
                className="glass rounded-2xl p-5 animate-rise"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <button
                  className="w-full text-left"
                  onClick={() => setOpen(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-display">{item.title}</h2>
                      <p className="text-sm text-muted-foreground mt-1">{item.prompt}</p>
                    </div>
                    <span className="chip shrink-0">{item.difficulty}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {item.asked.map((a) => (
                      <span key={a} className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                        {a}
                      </span>
                    ))}
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-border animate-fade-in space-y-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-primary mb-1">Approach</div>
                      <p className="text-sm leading-relaxed">{item.approach}</p>
                    </div>
                    {item.complexity && (
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] text-primary mb-1">Complexity</div>
                        <p className="text-sm text-muted-foreground">{item.complexity}</p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.moduleId && (
                        <Button asChild size="sm" variant="secondary" className="rounded-full">
                          <Link to={`/modules/${item.moduleId}`}>Study the module</Link>
                        </Button>
                      )}
                      <Button asChild size="sm" className="rounded-full">
                        <Link to="/assistant">Ask the assistant</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
          {list.length === 0 && (
            <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
              No questions match that filter yet — try another company or type.
            </div>
          )}
        </div>
      </section>
    </Shell>
  );
}
