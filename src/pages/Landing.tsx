import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Shell from "@/components/Shell";
import { useApp } from "@/context/AppContext";

export default function Landing() {
  const nav = useNavigate();
  const { user } = useApp();
  return (
    <Shell>
      {/* HERO */}
      <section className="min-h-[80vh] grid place-items-center">
        <div className="max-w-3xl text-center animate-rise">
          <div className="inline-flex items-center gap-2 glass-soft rounded-full px-4 py-1.5 text-xs text-muted-foreground mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" /> Made for learners who want to actually finish something · v1.0
          </div>
          <h1 className="font-display text-6xl md:text-7xl leading-[1.05] text-glow-white">
            Your quiet corner of the internet to actually learn how to code.
          </h1>
          <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-xl mx-auto">
            No shouting thumbnails. No 400-tab spiral. Just one calm path — a lesson, an honest test, a real assignment —
            with a mentor beside you when you're stuck.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Button size="lg" onClick={() => nav(user ? "/intro" : "/auth")} className="rounded-full px-7">
              {user ? "Pick up where you left off" : "Start learning — it's free"}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => nav("/team")} className="rounded-full px-7">
              Who built this
            </Button>
          </div>
          <div className="mt-14 text-xs text-muted-foreground/70 animate-pulse">↓ keep scrolling — there's a story here</div>
        </div>
      </section>

      {/* WHY */}
      <section className="py-24 max-w-4xl mx-auto">
        <div className="text-xs uppercase tracking-[0.4em] text-muted-foreground mb-4">Why this exists</div>
        <h2 className="font-display text-4xl md:text-5xl text-glow-white leading-tight">
          I built the learning experience I wish I'd had at 3 AM on a Tuesday.
        </h2>
        <div className="mt-8 space-y-5 text-base md:text-lg leading-relaxed text-foreground/85">
          <p>
            You know the feeling. Half a YouTube tutorial in one tab. A Medium article you're not really reading in another.
            A LeetCode problem you opened and closed twice. Discord pings. Slack pings. And somehow, three hours later,
            you haven't actually learned anything new.
          </p>
          <p>
            Dev-Assistant is the opposite of that. One track. One module at a time. A short lesson,
            then a monitored practice test that quietly holds you honest, then a real coding assignment you build in the browser.
            An AI mentor sits next to you and answers <em>why</em> — never just <em>what</em>.
          </p>
          <p className="text-glow-ocean italic">
            Slow is smooth. Smooth is fast. Finished is everything.
          </p>
        </div>
      </section>


      {/* PROBLEMS SOLVED */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto">
          <div className="text-xs uppercase tracking-[0.4em] text-muted-foreground mb-4">Things this actually fixes</div>
          <h2 className="font-display text-4xl md:text-5xl text-glow-white">Six small silent problems that quietly kill self-teaching.</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-10">
            {[
              ["Random tutorial loops", "You bounce between videos and never finish a track. Dev-Assistant gives you a single linear path: Learn → Practice → Build."],
              ["No accountability", "Nothing checks whether you actually understood. Our 30-question monitored MCQ exam tests recall, not vibes."],
              ["Cheating yourself", "Tab-switching, copy-paste, AI auto-complete in the test. Our integrity monitor catches it and ends the session."],
              ["Wandering AI chats", "ChatGPT will answer anything — usually too much. Our assistant maps your question to the exact module and routes you there."],
              ["No record of growth", "After a year you can't show what you've done. Your dashboard tracks streaks, scores, completed modules and assignments — automatically."],
              ["IDE friction", "You spend hours on tooling instead of code. Dev-Assistant gives you an in-browser editor with run/submit and live monitoring."],
            ].map(([title, body], i) => (
              <article key={title}
                className="glass rounded-2xl p-6 hover-glow-white animate-pop"
                style={{ animationDelay: `${i * 90}ms` }}>
                <h3 className="font-display text-2xl text-glow-white mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 max-w-4xl mx-auto">
        <div className="text-xs uppercase tracking-[0.4em] text-muted-foreground mb-4">How it works</div>
        <h2 className="font-display text-4xl md:text-5xl text-glow-white">Four steps, repeated until you're fluent.</h2>

        <ol className="mt-10 space-y-6">
          {[
            ["01 · Pick a track", "DSA, Web, System Design, Databases or DevOps. Each track is a sequence of focused modules."],
            ["02 · Learn the module", "GeeksforGeeks-style sections — concepts, syntax cheatsheet, worked examples and pitfalls — all clickable, all responsive."],
            ["03 · Practice under monitoring", "30 timed MCQs. Tab-switching, copy-paste and devtools all count as strikes. Three strikes terminates the test."],
            ["04 · Build the assignment", "Open the in-browser IDE, write real code, run it, submit. Your progress and streak update automatically."],
          ].map(([head, body], i) => (
            <li key={head} className="glass rounded-2xl p-6 hover-glow-white animate-pop" style={{ animationDelay: `${i * 110}ms` }}>
              <div className="text-glow-ocean font-mono text-sm mb-1">{head}</div>
              <div className="text-base text-foreground/90">{body}</div>
            </li>
          ))}
        </ol>
      </section>

      {/* CLOSING CTA */}
      <section className="py-32 text-center">
        <h2 className="font-display text-5xl md:text-6xl text-glow-white">Enough drifting. Let's finish something.</h2>
        <p className="mt-5 text-muted-foreground max-w-xl mx-auto">
          Free to start, honest by design, and built by one developer who was tired of half-finished courses.
          Take five quiet minutes and open your first module.
        </p>
        <Button size="lg" onClick={() => nav(user ? "/modules" : "/auth")} className="rounded-full px-8 mt-8">
          {user ? "Open my modules" : "Create my free account"}
        </Button>
      </section>
    </Shell>
  );
}
