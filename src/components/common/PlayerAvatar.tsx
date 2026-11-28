
interface PlayerAvatarProps {
  initials: string;
  color: string;
  background: string;
  size?: number;
  borderColor?: string;
}

export default function PlayerAvatar({
  initials,
  color,
  background,
  size = 44,
  borderColor,
}: PlayerAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className="flex shrink-0 select-none items-center justify-center rounded-full font-bold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        color,
        backgroundColor: background,
        border: borderColor
          ? `3px solid ${borderColor}`
          : "none",
      }}
    >
      {initials}
    </div>
  );
}
