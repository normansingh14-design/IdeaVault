import { Link } from "react-router-dom";
import AvatarUploader from "../components/profile/AvatarUploader";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const needsPicture = !isAdmin && !user.avatar_url;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold">My profile</h1>
      {needsPicture && (
        <p className="mt-2 text-slate-600">Add a profile picture to continue.</p>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <AvatarUploader />
        </Card>
        <Card>
          <h2 className="text-xl font-semibold">{user.name}</h2>
          <p className="break-all text-slate-600">{user.email}</p>
          <p className="mt-2 capitalize text-slate-600">{user.role}</p>
          {!needsPicture && (
            <Link className="mt-6 inline-block font-semibold text-brand-700" to="/dashboard">
              Go to dashboard
            </Link>
          )}
        </Card>
      </div>
    </Container>
  );
}