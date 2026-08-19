'use client';

export { NotificationsPage, SavedPage } from './saved-notifications-api-pages';

/*
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import {
  FaAt,
  FaBookOpen,
  FaCheckDouble,
  FaRegComment,
  FaRegFileAlt,
  FaSearch,
  FaShieldAlt,
  FaUsers,
} from 'react-icons/fa';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { NotificationsPage as ApiNotificationsPage, SavedPage as ApiSavedPage } from './saved-notifications-api-pages';

type SavedItem = {
  title: string;
  meta: string;
  category: 'Posts' | 'Research' | 'Communities';
  href: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

type NotificationItem = {
  title: string;
  meta: string;
  category: 'Replies' | 'Mentions' | 'Communities' | 'Moderation';
  action: 'View' | 'Review';
  unread?: boolean;
  href: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

const savedFilters = ['All', 'Posts', 'Research', 'Communities'] as const;
const notificationFilters = ['All', 'Replies', 'Mentions', 'Communities', 'Moderation'] as const;

const savedItems: SavedItem[] = [
  {
    title: 'How people experience support during cardiac rehabilitation',
    meta: 'Research · Heart Health · Saved yesterday',
    category: 'Research',
    href: '/?research=cardiac-rehabilitation-support',
    icon: FaBookOpen,
  },
  {
    title: 'How did you rebuild confidence after rehabilitation?',
    meta: 'Post · Heart Health · Saved 3 days ago',
    category: 'Posts',
    href: '/?post=confidence-after-rehabilitation',
    icon: FaRegFileAlt,
  },
  {
    title: 'Caregiver Support',
    meta: 'Community · 14.2K members',
    category: 'Communities',
    href: '/community',
    icon: FaUsers,
  },
];

const notificationItems: NotificationItem[] = [
  {
    title: 'James replied to your Heart Health post',
    meta: '"This helped me feel more prepared..." · 18 minutes ago',
    category: 'Replies',
    action: 'View',
    unread: true,
    href: '/',
    icon: FaRegComment,
  },
  {
    title: 'Mei mentioned you in a research discussion',
    meta: 'Heart Health · 1 hour ago',
    category: 'Mentions',
    action: 'View',
    unread: true,
    href: '/',
    icon: FaAt,
  },
  {
    title: 'A reported post needs owner review',
    meta: 'Heart Health moderation queue · 2 hours ago',
    category: 'Moderation',
    action: 'Review',
    unread: true,
    href: '/community',
    icon: FaShieldAlt,
  },
  {
    title: 'Caregiver Support updated its guidelines',
    meta: 'Community update · Yesterday',
    category: 'Communities',
    action: 'View',
    href: '/community',
    icon: FaUsers,
  },
];

function LegacySavedPage() {
  const [activeFilter, setActiveFilter] = useState<(typeof savedFilters)[number]>('All');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return savedItems.filter((item) => {
      const matchesFilter = activeFilter === 'All' || item.category === activeFilter;
      const matchesSearch = !query || `${item.title} ${item.meta} ${item.category}`.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  return (
    <LibraryPageShell
      title="Saved"
      description="Your private library of posts, research summaries, and communities."
      filters={savedFilters}
      activeFilter={activeFilter}
      onFilterChange={(filter) => setActiveFilter(filter as (typeof savedFilters)[number])}
      search={
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Search saved items"
          ariaLabel="Search saved items"
        />
      }
    >
      <Card className="overflow-hidden rounded-[18px] shadow-none">
        {filteredItems.map((item) => (
          <LibraryRow
            key={item.title}
            icon={item.icon}
            title={item.title}
            meta={item.meta}
            href={item.href}
            action="Open"
          />
        ))}
        {filteredItems.length === 0 && <EmptyLibraryRow text="No saved items match this search." />}
      </Card>
    </LibraryPageShell>
  );
}

function LegacyNotificationsPage() {
  const [activeFilter, setActiveFilter] = useState<(typeof notificationFilters)[number]>('All');
  const [readAll, setReadAll] = useState(false);

  const filteredItems = useMemo(
    () =>
      notificationItems.filter(
        (item) => activeFilter === 'All' || item.category === activeFilter
      ),
    [activeFilter]
  );

  return (
    <LibraryPageShell
      title="Notifications"
      description="Replies, mentions, community updates, and moderation activity."
      filters={notificationFilters}
      activeFilter={activeFilter}
      onFilterChange={(filter) => setActiveFilter(filter as (typeof notificationFilters)[number])}
      headerAction={
        <button
          type="button"
          onClick={() => setReadAll(true)}
          className="inline-flex min-h-11 items-center gap-3 rounded-[12px] border border-[#d9ddd2] bg-white px-4 text-sm font-bold text-[#101511] transition hover:border-[#b8c2b3] hover:bg-[#fbfcf8]"
        >
          <FaCheckDouble size={19} className="text-[#0b1f1b]" />
          Mark all as read
        </button>
      }
    >
      <Card className="overflow-hidden rounded-[18px] shadow-none">
        {filteredItems.map((item) => (
          <LibraryRow
            key={item.title}
            icon={item.icon}
            title={item.title}
            meta={item.meta}
            href={item.href}
            action={item.action}
            highlighted={Boolean(item.unread && !readAll)}
          />
        ))}
        {filteredItems.length === 0 && <EmptyLibraryRow text="No notifications in this category." />}
      </Card>
    </LibraryPageShell>
  );
}

function LibraryPageShell({
  title,
  description,
  filters,
  activeFilter,
  onFilterChange,
  children,
  search,
  headerAction,
}: {
  title: string;
  description: string;
  filters: readonly string[];
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  children: ReactNode;
  search?: ReactNode;
  headerAction?: ReactNode;
}) {
  return (
    <section className="compact-library-ui mx-auto w-full max-w-[1630px] px-4 pb-12 pt-8 sm:px-8 lg:px-10">
      <div className="rounded-[18px] border border-[#d9ddd2] bg-white px-6 py-8 sm:px-9 lg:flex lg:min-h-[150px] lg:items-center lg:justify-between lg:gap-8">
        <div>
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#101511]">
            {title}
          </h1>
          <p className="mt-2 max-w-3xl text-[15px] leading-6 text-[#59625b]">
            {description}
          </p>
        </div>
        {headerAction && <div className="mt-6 shrink-0 lg:mt-0">{headerAction}</div>}
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => onFilterChange(filter)}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition',
                activeFilter === filter
                  ? 'bg-[#0f5a3a] text-white'
                  : 'bg-white text-[#59625b] hover:bg-[#f4f6f0]'
              )}
            >
              {filter}
            </button>
          ))}
        </div>
        {search && <div className="w-full lg:max-w-[414px]">{search}</div>}
      </div>

      <div className="mt-8">{children}</div>
    </section>
  );
}

function SearchBox({
  value,
  onChange,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
}) {
  return (
    <label className="flex h-11 items-center gap-3 rounded-[12px] border border-[#d9ddd2] bg-white px-4 text-[#687068]">
      <FaSearch size={17} className="shrink-0" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-9 border-0 bg-transparent px-0 text-sm shadow-none outline-none ring-0 placeholder:text-[#7a827b] focus:border-none focus:outline-none focus:ring-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
    </label>
  );
}

function LibraryRow({
  icon: Icon,
  title,
  meta,
  href,
  action,
  highlighted,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  meta: string;
  href: string;
  action: string;
  highlighted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'grid min-h-[82px] grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#e7e9e3] px-5 transition last:border-b-0 sm:px-8',
        highlighted && 'border-l-4 border-l-[#0f5a3a] bg-[#f5faf3] pl-4 sm:pl-7',
        !highlighted && 'hover:bg-[#fbfcf8]'
      )}
    >
      <span className="grid h-11 w-11 place-items-center rounded-[12px] bg-[#eef2e8] text-[#0f5a3a]">
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-bold leading-5 text-[#101511]">
          {title}
        </span>
        <span className="mt-1 block truncate text-xs text-[#59625b]">{meta}</span>
      </span>
      <span className="ml-3 text-xs font-bold text-[#0f5a3a]">{action}</span>
    </Link>
  );
}

function EmptyLibraryRow({ text }: { text: string }) {
  return (
    <div className="flex min-h-[95px] items-center justify-center px-6 text-sm font-semibold text-[#687068]">
      {text}
    </div>
  );
}

export { ApiNotificationsPage as NotificationsPage, ApiSavedPage as SavedPage };
*/
