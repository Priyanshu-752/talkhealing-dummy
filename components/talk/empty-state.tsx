export function EmptyState({ title = 'No data found', description }: { title?: string; description?: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-[14px] border border-dashed border-[#d9ddd2] bg-[#f4f6f0] p-8 text-center">
      <p className="text-base font-bold text-[#20231f]">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm text-[#687068]">{description}</p>}
    </div>
  );
}
