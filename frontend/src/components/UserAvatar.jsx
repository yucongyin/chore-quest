export default function UserAvatar({ user, size = 'md', showName = false }) {
  if (!user) return null;
  const sizes = { xs: 'w-5 h-5 text-xs', sm: 'w-7 h-7 text-sm', md: 'w-8 h-8 text-base', lg: 'w-12 h-12 text-xl', xl: 'w-16 h-16 text-3xl' };
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`${sizes[size]} rounded-full flex items-center justify-center border-2 flex-shrink-0`}
        style={{ backgroundColor: user.color + '22', borderColor: user.color + '66' }}
        title={user.name}
      >
        {user.avatar}
      </span>
      {showName && <span className="text-sm font-medium text-slate-200">{user.name}</span>}
    </span>
  );
}
