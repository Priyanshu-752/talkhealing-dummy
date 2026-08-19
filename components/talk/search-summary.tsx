import { FaSearch } from 'react-icons/fa';
import { Input } from '@/components/ui/input';

export function SearchSummary({
  count,
  type,
  value,
  onChange,
}: {
  count: number;
  type: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-[14px] border border-[#d9ddd2] bg-white p-3 shadow-[0_7px_22px_rgba(36,53,39,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-4">
      <p className="text-sm font-bold text-[#687068]">
        <span className="text-[#20231f]">{count}</span> {type}
      </p>
      <label className="flex w-full items-center gap-2 rounded-[10px] border border-[#d9ddd2] bg-[#f4f6f0] px-3 sm:max-w-sm">
        <FaSearch size={17} className="text-[#687068]" />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 border-0 bg-transparent px-0 focus:ring-0"
          placeholder={`Search ${type}...`}
        />
      </label>
    </div>
  );
}
