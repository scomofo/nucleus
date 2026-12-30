import type { ModuleId } from "@/lib/curriculum";

export function LessonArt({ id }: { id: ModuleId }) {
  return (
    <img
      className="size-full object-contain"
      src={`/models/${id}.webp`}
      width={640}
      height={400}
      alt=""
      loading="lazy"
    />
  );
}
