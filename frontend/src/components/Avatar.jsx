export default function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (user?.profileImage) {
    return <img className="avatar" style={style} src={user.profileImage} alt={user.username} />;
  }
  return (
    <div className="avatar avatar-fallback" style={style} aria-label={user?.username}>
      {user?.username?.[0]?.toUpperCase() || '?'}
    </div>
  );
}
