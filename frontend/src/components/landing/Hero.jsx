import Container from "../layout/Container";
import Button from "../ui/Button";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section id="top" className="pt-12 sm:pt-14">
      <Container className="max-w-[1260px]">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div>
            <p className="text-sm font-bold tracking-[0.08em] text-brand-600">
              STUDENT INNOVATION PLATFORM
            </p>
            <h1 className="mt-4 max-w-[680px] text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl">
              Turn your ideas
              <br className="hidden lg:block" /> into real projects.
            </h1>
            <p className="mt-5 max-w-[650px] text-lg leading-8 text-slate-600 sm:text-xl">
              Share project ideas, find teammates who match your skills, manage
              tasks and showcase what you build, all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/register" className="min-h-12 px-6">
                Get started
              </Button>
              <Button
                as="a"
                href="#features"
                variant="outline"
                className="min-h-12 border-brand-100 bg-white px-6"
              >
                Explore ideas
              </Button>
            </div>
          </div>

          <div className="rounded-[28px] bg-linear-to-br from-slate-900 via-[#30276f] to-[#6253f4] p-6 text-white sm:p-8">
            <div className="rounded-[18px] bg-white p-5 text-slate-900 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Smart Campus Portal</h2>
                <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  92% match
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Needs: Frontend, UI/UX, Database
              </p>
              <div className="mt-2 flex gap-2">
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                  React
                </span>
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                  Node.js
                </span>
              </div>
              <div
                className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label="Team match"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={67}
              >
                <div className="h-full w-2/3 rounded-full bg-brand-600" />
              </div>
            </div>
            <p className="mt-5 text-sm font-medium text-brand-50">
              3 of 5 teammates joined · 5 days left
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
