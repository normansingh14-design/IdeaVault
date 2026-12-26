import { useState } from "react";
import { removeAvatar, uploadAvatar } from "../../api/profile";
import { useAuth } from "../../hooks/useAuth";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";

export default function AvatarUploader() {
  const { user, isAdmin, updateUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(request) {
    setBusy(true);
    setError("");
    try {
      const data = await request();
      updateUser(data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function choose(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller");
      return;
    }
    save(() => uploadAvatar(file));
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Avatar user={user} className="h-32 w-32 text-4xl" />
      <Alert>{error}</Alert>
      <label className="w-full text-center text-sm font-medium text-slate-700">
        {busy ? "Saving..." : "Choose a JPG, PNG or WEBP (max 2 MB)"}
        <input
          accept="image/jpeg,image/png,image/webp"
          className="mt-2 block w-full text-sm"
          disabled={busy}
          onChange={choose}
          type="file"
        />
      </label>
      {isAdmin && user.avatar_url && (
        <Button disabled={busy} onClick={() => save(removeAvatar)} variant="danger">
          Remove picture
        </Button>
      )}
    </div>
  );
}