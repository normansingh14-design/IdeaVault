import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { createIdea, deleteIdea, getDashboard, getIdea, updateIdea } from "../api/ideas";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import IdeaDetailsModal from "../components/dashboard/IdeaDetailsModal";
import IdeaFormModal from "../components/dashboard/IdeaFormModal";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";

const navigation = [
  { label: "Home", to: "/dashboard", view: "home" },
  { label: "Explore", to: "/dashboard?view=explore", view: "explore" },
  { label: "My Ideas", to: "/dashboard?view=mine", view: "mine" },
  { label: "My Teams", to: "/dashboard?view=mine#trending", view: "mine" },
  { label: "Tasks", to: "/students" },
  { label: "Messages", to: "/dashboard#trending" },
  { label: "Profile", to: "/profile" },
  { label: "Portfolio", to: "/dashboard?view=mine", view: "mine" },
  { label: "Admin Panel", to: "/admin/users" },
];

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function Sidebar({ user, view, mobile = false, onNavigate }) {
  const activeLabel =
    view === "mine" ? "My Ideas" : view === "explore" ? "Explore" : "Home";
  return (
    <aside
      className={`${
        mobile ? "fixed inset-0 z-40 lg:hidden" : "fixed inset-y-0 left-0 z-30 hidden lg:flex"
      }`}
    >
      {mobile && (
        <button
          aria-label="Close navigation"
          className="absolute inset-0 bg-slate-950/50"
          onClick={onNavigate}
          type="button"
        />
      )}
      <div className="relative flex h-full w-[245px] flex-col bg-[#111a3b] px-4 py-[26px] text-white">
        <Link
          className="mb-6 flex items-center gap-2.5 px-2.5 text-2xl font-extrabold tracking-tight"
          onClick={onNavigate}
          to="/dashboard"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#6253f4] text-lg font-bold">
            I
          </span>
          <span>
            Idea <span className="text-[#aaa0ff]">Vault</span>
          </span>
        </Link>

        <nav aria-label="Dashboard" className="flex flex-col gap-1">
          {navigation.map((item) => {
            const active = item.label === activeLabel;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#29335f] text-white"
                    : "text-slate-200 hover:bg-[#202b52] hover:text-white"
                }`}
                key={item.label}
                onClick={onNavigate}
                to={item.to}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div
          className="mt-auto rounded-xl bg-[#202b52] px-3.5 py-3 text-xs leading-5 text-slate-200"
          id="profile"
        >
          <p>Logged in as</p>
          <p className="font-semibold text-white">{user.name}</p>
          <p>{user.role === "student" ? "Student" : user.role}</p>
        </div>
      </div>
    </aside>
  );
}

function IdeaCard({ idea, onView }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#e1e5f0] bg-white p-5">
      <div
        aria-hidden="true"
        className="h-24 rounded-[14px] bg-gradient-to-br from-[#e9e6ff] to-[#def2ff]"
      />
      <div className="mt-3.5 flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold leading-6 text-[#0b1835]">{idea.title}</h3>
        <span className="shrink-0 rounded-full bg-[#dff8ef] px-2.5 py-1 text-xs font-bold text-[#078b71]">
          {idea.match_score > 0 ? `${idea.match_score}% match` : "New idea"}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {idea.skills.slice(0, 2).map((skill) => (
          <span
            className="rounded-full bg-[#f0efff] px-2.5 py-1 text-xs font-semibold text-[#4537d2]"
            key={skill}
          >
            {skill}
          </span>
        ))}
      </div>
      <p className="mt-4 min-h-12 text-sm leading-[1.4rem] text-[#52617d]">
        {idea.description}
      </p>
      <p className="mt-2 text-sm text-[#52617d]">
        {idea.member_count}/{idea.max_members} members · {idea.commitment}
      </p>
      <Button className="mt-3 w-full rounded-xl" onClick={() => onView(idea.id)}>
        View details
      </Button>
    </article>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const view = searchParams.get("view") || "home";
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [dashboard, setDashboard] = useState({ ideas: [], stats: null });
  const [loadedKey, setLoadedKey] = useState("");
  const [requestError, setRequestError] = useState(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [showIdeaForm, setShowIdeaForm] = useState(false);
  const [savingIdea, setSavingIdea] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [editingIdea, setEditingIdea] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const requestKey = `${debouncedSearch}\u0000${view}\u0000${refreshVersion}`;
  const loading = loadedKey !== requestKey;
  const error = requestError?.key === requestKey ? requestError.message : "";

  useEffect(() => {
    let active = true;
    getDashboard({ search: debouncedSearch, mine: view === "mine" })
      .then((data) => {
        if (active) {
          setDashboard(data);
          setRequestError(null);
        }
      })
      .catch((requestError) => {
        if (active) {
          setRequestError({ key: requestKey, message: requestError.message });
        }
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, refreshVersion, requestKey, view]);

  const visibleIdeas = useMemo(
    () => (showAll || view === "explore" || view === "mine" ? dashboard.ideas : dashboard.ideas.slice(0, 3)),
    [dashboard.ideas, showAll, view],
  );
  const stats = dashboard.stats;
  const firstName = user.name.split(/\s+/)[0];
  const heading = view === "mine" ? "My ideas" : view === "explore" ? "Explore ideas" : "Trending ideas";
  const heroMessage =
    view === "mine"
      ? "Manage your ideas and the teams you are building."
      : `Explore ${dashboard.ideas.length} ${
          dashboard.ideas.length === 1 ? "idea" : "ideas"
        } and find your next collaboration.`;

  async function submitIdea(idea) {
    setSavingIdea(true);
    try {
      await createIdea(idea);
      setShowIdeaForm(false);
      setRefreshVersion((version) => version + 1);
      setShowAll(true);
    } finally {
      setSavingIdea(false);
    }
  }

  const canManage =
    selectedIdea && (user.role === "admin" || selectedIdea.owner_id === user.id);

  async function saveChanges(idea) {
    setSavingIdea(true);
    try {
      await updateIdea(editingIdea.id, idea);
      setEditingIdea(null);
      setRefreshVersion((version) => version + 1);
    } finally {
      setSavingIdea(false);
    }
  }

  async function removeIdea() {
    if (!window.confirm(`Delete "${selectedIdea.title}"?`)) return;
    try {
      await deleteIdea(selectedIdea.id);
      setRefreshVersion((version) => version + 1);
    } catch (deleteError) {
      setDetailError(deleteError.message);
    }
    setSelectedIdea(null);
  }

  async function openIdea(id) {
    setDetailLoading(true);
    setDetailError("");
    try {
      const idea = await getIdea(id);
      setSelectedIdea(idea);
    } catch (requestError) {
      setDetailError(requestError.message);
    } finally {
      setDetailLoading(false);
    }
  }

  function exploreIdeas() {
    document.getElementById("trending")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-[#f4f6ff] text-[#101b36]">
      <Sidebar user={user} view={view} />
      {mobileNavigationOpen && (
        <Sidebar
          mobile
          onNavigate={() => setMobileNavigationOpen(false)}
          user={user}
          view={view}
        />
      )}

      <div className="min-h-screen lg:ml-[245px]">
        <header className="relative z-20 flex h-[72px] items-center justify-between border-b border-[#e7e9f1] bg-white px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileNavigationOpen(true)}
              type="button"
            >
              <span className="text-xl">☰</span>
            </button>
            <div className="relative w-full max-w-[340px]">
              <svg
                aria-hidden="true"
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              <input
                aria-label="Search projects, skills, keywords"
                className="h-12 w-full rounded-xl border border-[#cbd1e0] bg-white pl-10 pr-3 text-sm outline-none placeholder:text-[#778198] focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects, skills, keywords"
                type="search"
                value={search}
              />
            </div>
          </div>
          <div className="ml-3 flex shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#7660ff] to-[#35a8ff] text-sm font-bold text-white">
              {initials(user.name)}
            </span>
            <span className="hidden text-sm font-semibold text-slate-900 sm:inline">
              {firstName}
            </span>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-8 sm:py-8">
          <section className="rounded-[24px] bg-gradient-to-r from-[#141d45] via-[#34266f] to-[#6151f4] px-7 py-8 text-white sm:px-9 sm:py-9">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 text-base text-indigo-100">
              {heroMessage}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                className="rounded-xl px-6 text-sm text-[#4c3fe3]"
                onClick={exploreIdeas}
                variant="light"
              >
                Explore ideas
              </Button>
              <Button
                className="rounded-xl border-[#aaa0ff] px-6 text-sm text-white hover:bg-white/10"
                onClick={() => setShowIdeaForm(true)}
                variant="outline"
              >
                Post your idea
              </Button>
            </div>
          </section>

          <section aria-label="Your dashboard statistics" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="My Projects"
              value={stats?.projectCount ?? "—"}
              detail={`${stats?.activeProjectCount ?? 0} active`}
            />
            <StatCard
              label="Team Members"
              value={stats?.teamMemberCount ?? "—"}
              detail="Across projects"
            />
            <StatCard
              label="Best Match"
              value={stats?.bestMatch ? `${stats.bestMatch.match_score}%` : "—"}
              detail={stats?.bestMatch?.title || "No matches yet"}
            />
            <StatCard
              label="XP Level"
              value={stats?.level ?? "—"}
              detail={`${(stats?.xp ?? 0).toLocaleString()} XP`}
            />
          </section>

          <section className="mt-6" id="trending">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-[22px] font-bold tracking-tight text-[#101b36]">{heading}</h2>
              {dashboard.ideas.length > 3 && view !== "mine" && (
                <Button
                  className="rounded-xl border-[#d1ceff] px-5 text-sm text-[#4c3fe3]"
                  onClick={() => setShowAll((current) => !current)}
                  variant="outline"
                >
                  {showAll || view === "explore" ? "Show less" : "View all"}
                </Button>
              )}
            </div>

            {error && <Alert>{error}</Alert>}
            {detailError && <Alert>{detailError}</Alert>}
            {loading ? (
              <p className="rounded-2xl border border-[#e1e5f0] bg-white p-6 text-sm text-slate-600">
                Loading ideas...
              </p>
            ) : visibleIdeas.length ? (
              <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visibleIdeas.map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} onView={openIdea} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#cbd1e0] bg-white px-6 py-12 text-center">
                <h3 className="font-semibold text-slate-900">
                  {view === "mine" ? "You haven't posted an idea yet" : "No ideas found"}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {view === "mine"
                    ? "Share your project and invite others to work with you."
                    : "Try another search, or post the first idea."}
                </p>
                {view === "mine" && (
                  <Button className="mt-5" onClick={() => setShowIdeaForm(true)}>
                    Post your idea
                  </Button>
                )}
              </div>
            )}
            {detailLoading && (
              <p aria-live="polite" className="mt-3 text-sm text-slate-600">
                Loading idea details...
              </p>
            )}
          </section>
        </main>
      </div>

      {editingIdea && (
        <IdeaFormModal
          idea={editingIdea}
          onClose={() => setEditingIdea(null)}
          onSubmit={saveChanges}
          saving={savingIdea}
        />
      )}
      {showIdeaForm && (
        <IdeaFormModal
          onClose={() => setShowIdeaForm(false)}
          onSubmit={submitIdea}
          saving={savingIdea}
        />
      )}
      {selectedIdea && (
        <IdeaDetailsModal
          idea={selectedIdea}
          onClose={() => setSelectedIdea(null)}
          onDelete={canManage ? removeIdea : undefined}
          onEdit={
            canManage
              ? () => {
                  setEditingIdea(selectedIdea);
                  setSelectedIdea(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

function StatCard({ label, value, detail }) {
  return (
    <article className="min-h-[128px] rounded-2xl border border-[#e1e5f0] bg-white px-5 py-5">
      <p className="text-base text-[#52617d]">{label}</p>
      <p className="mt-1 text-[30px] font-bold leading-9 text-[#0c1833]">{value}</p>
      <p className="mt-1 truncate text-base text-[#52617d]" title={detail}>
        {detail}
      </p>
    </article>
  );
}
