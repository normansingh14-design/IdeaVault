import { Link } from "react-router-dom";
import heroPhoto from "../../assets/hero.jpg";
import { useAuth } from "../../hooks/useAuth";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  const { user } = useAuth();

  return (
    <section id="top" className="pt-10 sm:pt-16">
      <Container className="max-w-[1260px]">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl">
              Got an idea?
              <br />
              Find your{" "}
              <span className="relative inline-block text-brand-600">
                people.
                <svg aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full" preserveAspectRatio="none" viewBox="0 0 200 12">
                  <path d="M3 9C50 3 130 2 197 7" fill="none" stroke="#f59e0b" strokeLinecap="round" strokeWidth="4" />
                </svg>
              </span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-slate-600">
              Great projects often stall in a group chat. Write yours down here,
              say which skills you need, and let other students find it.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Button as={Link} to={user ? "/dashboard" : "/register"}>
                {user ? "Open my dashboard" : "Share your idea"}
              </Button>
              <a className="font-semibold text-slate-700 underline underline-offset-4" href="#how">
                See how it works
              </a>
            </div>
          </div>

          <figure className="rotate-1 rounded-md bg-white p-3 pb-4 shadow-xl">
            <img
              alt="Students working together on a project"
              className="aspect-[4/3] w-full rounded-sm object-cover"
              src={heroPhoto}
            />
            <figcaption className="mt-3 text-center text-sm italic text-slate-600">
              Every project starts with someone saying “what if?”
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}