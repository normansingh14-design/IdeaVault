import { fileUrl } from "../../utils/urls";

export default function Avatar({ user, className = "h-10 w-10" }) {
  if (user.avatar_url) {
    return (
      <img
        alt={`${user.name}'s profile`}
        className={`${className} shrink-0 rounded-full object-cover`}
        src={fileUrl(user.avatar_url)}
      />
    );
  }

  return (
    <span className={`${className} flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700`}>
      {user.name.trim()[0]?.toUpperCase()}
    </span>
  );
}