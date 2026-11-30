export const Skeleton = ({
  className = "",
  count = 1,
  height = "h-4",
  width = "w-full",
  rounded = "rounded-md",
}) => {
  const items = Array.from({ length: count });

  if (count === 1) {
    return (
      <div
        className={`animate-pulse bg-slate-200/70 ${height} ${width} ${rounded} ${className}`}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      {items.map((_, idx) => (
        <div
          key={idx}
          className={`animate-pulse bg-slate-200/70 ${height} ${width} ${rounded} ${className}`}
        />
      ))}
    </div>
  );
};

export default Skeleton;
