import { Link, useNavigate } from "react-router-dom";
import Shell from "@/components/Shell";
import { Button } from "@/components/ui/button";

const DEVS = [
  {
    img: "/dev4.jpg", name: "Yash Bisht", role: "Original Designer and Developer",
    linkedin: "https://www.linkedin.com/in/yash-bisht-1a74752a8/",
    bio: "Sole architect of Dev-Assistant. Designed the entire product from the first sketch to the shipped app — data model, AI conversation layer, monitored assessments, the IDE surface and every screen the user touches.",
    responsibilities: [
      "Product vision, design system & UI",
      "Database schema, RLS policies & streak engine",
      "AI gateway integration (Lovable AI)",
      "Frontend, backend & admin panel — end to end",
    ],
    codebase: ["src/*", "supabase/migrations/*", "supabase/functions/*", "src/pages/Admin.tsx"],
  },
];

export default function Team() {
  const nav = useNavigate();
  return (
    <Shell>
      <div className="pt-6 pb-10 max-w-3xl">
        <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Team</div>
        <h1 className="font-display text-5xl text-glow-white">The people behind Dev-Assistant.</h1>
        <p className="text-muted-foreground mt-3">
          A small team obsessed with calm, structured learning experiences. Each card below also lists the parts
          of the codebase that person owns — that's how we divide the work.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DEVS.map((d, i) => (
          <article
            key={d.name}
            className="glass rounded-3xl overflow-hidden hover-glow-white animate-pop"
            style={{ animationDelay: `${i * 140}ms` }}
          >
            <div className="grid grid-cols-[100px_1fr] sm:grid-cols-[140px_1fr] gap-4 sm:gap-5 p-4 sm:p-5">
              <div className="aspect-[4/5] overflow-hidden rounded-xl sm:rounded-2xl bg-muted">
                <img src={d.img} alt={`${d.name} — ${d.role}`} className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="font-display text-2xl text-glow-white">{d.name}</div>
                <div className="text-xs text-glow-ocean mt-0.5">{d.role}</div>
                <p className="text-sm text-foreground/85 mt-3 leading-relaxed">{d.bio}</p>
                <a
                  href={d.linkedin} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-3 text-xs text-primary hover:underline"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <div className="px-5 pb-5">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Responsibilities</div>
              <ul className="text-sm text-foreground/85 space-y-1 mb-4">
                {d.responsibilities.map((r) => (
                  <li key={r} className="flex gap-2"><span className="text-primary">▸</span><span>{r}</span></li>
                ))}
              </ul>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Codebase ownership · click to open</div>
              <div className="flex flex-wrap gap-1.5">
                {d.codebase.map((f) => (
                  <Link
                    key={f}
                    to={`/file/${f.replace(/\*$/, "").replace(/^\//, "")}`}
                    className="text-[10px] glass-soft rounded px-2 py-1 font-mono text-muted-foreground hover:text-foreground hover:bg-primary/10 transition-colors break-all"
                  >
                    {f}
                  </Link>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 glass rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 animate-pop">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Internal · demo</div>
          <div className="font-display text-xl text-glow-white">Admin panel</div>
          <div className="text-sm text-muted-foreground">Restricted to team leads. Requires pass + key.</div>
        </div>
        <Button onClick={() => nav("/admin")} className="rounded-full">Enter admin panel →</Button>
      </div>
    </Shell>
  );
}
