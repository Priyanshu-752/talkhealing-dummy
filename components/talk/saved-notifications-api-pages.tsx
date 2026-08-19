'use client';

import type { ComponentType, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FaBookOpen, FaCheck, FaCheckDouble, FaRegFileAlt, FaSearch, FaShieldAlt } from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useStores } from '@/models';
import { PostDialog } from './post-dialog';
import { applyPostReaction } from './post-utils';
import { ResearchSummaryDialog } from './research-summary-dialog';
import { showToast } from './toast-message';
import type { Post, ResearchDetail } from './types';

const PAGE_SIZE = 10;

type SavedCategory = 'Posts' | 'Research';

type SavedRow = {
  id: string;
  title: string;
  meta: string;
  category: SavedCategory;
  href: string;
  targetId: string;
  targetType: 'CommunityPost' | 'Research';
  icon: ComponentType<{ size?: number; className?: string }>;
};

type NotificationRowData = {
  id: string;
  title: string;
  meta: string;
  href: string;
  action: string;
  isRead: boolean;
};

const savedFilters = ['All', 'Posts', 'Research'] as const;
const notificationFilters = ['All', 'Unread'] as const;

export const SavedPage = observer(function SavedPage() {
  const { communityStore } = useStores();
  const [activeFilter, setActiveFilter] = useState<(typeof savedFilters)[number]>('All');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<SavedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 500);
  const savedRequestId = useRef(0);
  const dialog = useInlineTargetDialog();
  const apiTargetType = activeFilter === 'Posts' ? 'CommunityPost' : activeFilter === 'Research' ? 'Research' : '';
  const savedQueryKey = `${apiTargetType}|${debouncedSearch}`;
  const previousSavedQueryKey = useRef(savedQueryKey);

  const loadSavedItems = useCallback(async (nextPage: number) => {
    const requestId = savedRequestId.current + 1;
    savedRequestId.current = requestId;
    const result = await communityStore.getSavedItems({
      page: nextPage,
      page_size: PAGE_SIZE,
      ...(apiTargetType ? { target_type: apiTargetType } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    });

    if (requestId !== savedRequestId.current) return;

    if (!result?.ok) {
      setItems([]);
      setTotal(0);
      setMessage('Unable to load saved items.');
      setLoading(false);
      return;
    }

    const data = (result as any).data;
    const rows = ((result as any).data?.results || [])
      .filter((item: any) => item.category === 'Posts' || item.category === 'Research')
      .map((item: any) => ({
        id: item.id,
        title: item.title || 'Saved item',
        meta: item.meta || item.target_type,
        category: item.category as SavedCategory,
        href: item.href || '/saved',
        targetId: item.target_id,
        targetType: item.target_type,
        icon: item.category === 'Research' ? FaBookOpen : FaRegFileAlt,
      }));
    setItems(rows);
    setTotal(Number(data?.count || 0));
    setPage(nextPage);
    setLoading(false);
  }, [apiTargetType, communityStore, debouncedSearch]);

  useEffect(() => {
    const queryChanged = previousSavedQueryKey.current !== savedQueryKey;
    if (queryChanged) {
      previousSavedQueryKey.current = savedQueryKey;
      if (page !== 1) {
        setPage(1);
        return;
      }
    }
    setLoading(true);
    setMessage('');
    loadSavedItems(page);
  }, [loadSavedItems, page, savedQueryKey]);

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter as (typeof savedFilters)[number]);
  };

  return (
    <LibraryPageShell
      title="Saved"
      description="Your private library of posts and research summaries."
      filters={savedFilters}
      activeFilter={activeFilter}
      onFilterChange={handleFilterChange}
      search={<SearchBox value={search} onChange={setSearch} placeholder="Search saved items" ariaLabel="Search saved items" />}
    >
      <Card className="overflow-hidden rounded-[18px] shadow-none">
        {loading ? (
          <LibraryRowsSkeleton />
        ) : items.map((item) => (
          <LibraryRow key={item.id} icon={item.icon} title={item.title} meta={item.meta} action="Open" onOpen={() => dialog.openTarget(item.targetType, item.targetId)} />
        ))}
        {!loading && items.length === 0 && <EmptyLibraryRow text={message || 'No saved items match this search.'} />}
      </Card>
      {!loading && (
        <PaginationControls
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={setPage}
        />
      )}
      {dialog.node}
    </LibraryPageShell>
  );
});

export const NotificationsPage = observer(function NotificationsPage() {
  const { notificationStore } = useStores();
  const [activeFilter, setActiveFilter] = useState<(typeof notificationFilters)[number]>('All');
  const [items, setItems] = useState<NotificationRowData[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState('');
  const dialog = useInlineTargetDialog();

  const loadNotifications = useCallback(async (nextPage: number) => {
    const result = await notificationStore.getNotifications({
      page: nextPage,
      page_size: PAGE_SIZE,
      ...(activeFilter === 'Unread' ? { is_read: 'false' } : {}),
    });
    if (!result?.ok) {
      setItems([]);
      setTotal(0);
      setMessage('Unable to load notifications.');
      return;
    }

    const data = (result as any).data;
    const rows = (data?.results || []).map((item: any) => ({
      id: item.id,
      title: item.title || 'Notification',
      meta: [item.message, formatDate(item.created_on)].filter(Boolean).join(' - '),
      href: item.href || '/notifications',
      action: item.action || 'View',
      isRead: Boolean(item.is_read),
    }));
    setItems(rows);
    setTotal(Number(data?.count || 0));
    setPage(nextPage);
  }, [activeFilter, notificationStore]);

  useEffect(() => {
    setLoading(true);
    setMessage('');
    loadNotifications(page).finally(() => setLoading(false));
  }, [loadNotifications, page]);

  const markRead = async (id: string) => {
    const result = await notificationStore.markNotificationRead(id);
    if (!result?.ok) {
      showToast('Unable to mark notification as read.', 'error');
      return;
    }
    const nextPage = activeFilter === 'Unread' && items.length === 1 && page > 1 ? page - 1 : page;
    await loadNotifications(nextPage);
    showToast('Notification marked as read.', 'success');
  };

  const markAllRead = async () => {
    const result = await notificationStore.markAllRead();
    if (!result?.ok) {
      showToast('Unable to mark notifications as read.', 'error');
      return;
    }
    setPage(1);
    await loadNotifications(1);
    showToast('Notifications marked as read.', 'success');
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter as (typeof notificationFilters)[number]);
    setPage(1);
  };

  return (
    <LibraryPageShell
      title="Notifications"
      description="Recent activity from your posts and communities."
      filters={notificationFilters}
      activeFilter={activeFilter}
      onFilterChange={handleFilterChange}
      headerAction={
        <button
          type="button"
          onClick={markAllRead}
          disabled={loading || notificationStore.unreadCount <= 0}
          className="inline-flex min-h-11 items-center gap-3 rounded-[12px] border border-[#d9ddd2] bg-white px-4 text-sm font-bold text-[#101511] transition hover:border-[#b8c2b3] hover:bg-[#fbfcf8] disabled:cursor-not-allowed disabled:opacity-55"
        >
          <FaCheckDouble size={19} className="text-[#0b1f1b]" />
          Mark all as read
        </button>
      }
    >
      <Card className="overflow-hidden rounded-[18px] shadow-none">
        {loading ? (
          <LibraryRowsSkeleton />
        ) : items.map((item) => (
          <NotificationRow
            key={item.id}
            item={item}
            onMarkRead={markRead}
            onView={() => dialog.openHref(item.href)}
          />
        ))}
        {!loading && items.length === 0 && <EmptyLibraryRow text={message || 'No notifications yet.'} />}
      </Card>
      {!loading && (
        <PaginationControls
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={setPage}
        />
      )}
      {dialog.node}
    </LibraryPageShell>
  );
});

function LibraryPageShell({
  title,
  description,
  children,
  filters,
  activeFilter,
  onFilterChange,
  search,
  headerAction,
}: {
  title: string;
  description: string;
  children: ReactNode;
  filters?: readonly string[];
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
  search?: ReactNode;
  headerAction?: ReactNode;
}) {
  return (
    <section className="compact-library-ui mx-auto w-full max-w-[1630px] px-4 pb-12 pt-8 sm:px-8 lg:px-10">
      <div className="rounded-[18px] border border-[#d9ddd2] bg-white px-6 py-8 sm:px-9 lg:flex lg:min-h-[150px] lg:items-center lg:justify-between lg:gap-8">
        <div>
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#101511]">{title}</h1>
          <p className="mt-2 max-w-3xl text-[15px] leading-6 text-[#59625b]">{description}</p>
        </div>
        {headerAction && <div className="mt-6 shrink-0 lg:mt-0">{headerAction}</div>}
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {filters && activeFilter && onFilterChange ? (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => onFilterChange(filter)}
                className={cn(
                  'shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition',
                  activeFilter === filter ? 'bg-[#0f5a3a] text-white' : 'bg-white text-[#59625b] hover:bg-[#f4f6f0]'
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        ) : <span />}
        {search && <div className="w-full lg:max-w-[414px]">{search}</div>}
      </div>

      <div className="mt-8">{children}</div>
    </section>
  );
}

function SearchBox({ value, onChange, placeholder, ariaLabel }: { value: string; onChange: (value: string) => void; placeholder: string; ariaLabel: string }) {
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

function LibraryRow({ icon: Icon, title, meta, action, onOpen }: { icon: ComponentType<{ size?: number; className?: string }>; title: string; meta: string; action: string; onOpen: () => void }) {
  return (
    <div className="grid min-h-[82px] grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#e7e9e3] px-5 transition last:border-b-0 hover:bg-[#fbfcf8] sm:px-8">
      <span className="grid h-11 w-11 place-items-center rounded-[12px] bg-[#eef2e8] text-[#0f5a3a]">
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-bold leading-5 text-[#101511]">{title}</span>
        <span className="mt-1 block truncate text-xs text-[#59625b]">{meta}</span>
      </span>
      <button type="button" className="ml-3 text-xs font-bold text-[#0f5a3a]" onClick={onOpen}>
        {action}
      </button>
    </div>
  );
}

function NotificationRow({ item, onMarkRead, onView }: { item: NotificationRowData; onMarkRead: (id: string) => void | Promise<void>; onView: () => void }) {
  return (
    <div
      className={cn(
        'grid min-h-[82px] grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#e7e9e3] px-5 transition last:border-b-0 sm:px-8',
        !item.isRead && 'border-l-4 border-l-[#0f5a3a] bg-[#f5faf3] pl-4 sm:pl-7',
        item.isRead && 'hover:bg-[#fbfcf8]'
      )}
    >
      <span className="grid h-11 w-11 place-items-center rounded-[12px] bg-[#eef2e8] text-[#0f5a3a]">
        <FaShieldAlt size={18} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-bold leading-5 text-[#101511]">{item.title}</span>
        <span className="mt-1 block truncate text-xs text-[#59625b]">{item.meta}</span>
      </span>
      <span className="ml-3 flex items-center gap-3">
        {!item.isRead && (
          <button type="button" className="inline-flex items-center gap-1 text-xs font-bold text-[#59625b] hover:text-[#0f5a3a]" onClick={() => onMarkRead(item.id)}>
            <FaCheck size={13} />
            Read
          </button>
        )}
        <button type="button" onClick={() => { if (!item.isRead) onMarkRead(item.id); onView(); }} className="text-xs font-bold text-[#0f5a3a]">
          {item.action}
        </button>
      </span>
    </div>
  );
}

function EmptyLibraryRow({ text }: { text: string }) {
  return <div className="flex min-h-[95px] items-center justify-center px-6 text-sm font-semibold text-[#687068]">{text}</div>;
}

function LibraryRowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="divide-y divide-[#e7e9e3]" aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="grid min-h-[82px] grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 px-5 sm:px-8">
          <Skeleton className="h-11 w-11 rounded-[12px]" />
          <span>
            <Skeleton className="h-4 w-64 max-w-full" />
            <Skeleton className="mt-2 h-3 w-44 max-w-full" />
          </span>
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  );
}

function PaginationControls({
  page,
  pageSize,
  total,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);
  const pages = getVisiblePages(page, totalPages);

  return (
    <div className="mt-5 flex flex-col gap-3 rounded-[14px] border border-[#d9ddd2] bg-white px-4 py-3 text-sm text-[#59625b] sm:flex-row sm:items-center sm:justify-between">
      <span className="font-semibold">
        Showing {start}-{end} of {total}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-9 rounded-[10px] border border-[#d9ddd2] px-3 text-xs font-bold text-[#101511] transition hover:bg-[#f4f6f0] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Previous
        </button>
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={page === pageNumber ? 'page' : undefined}
            className={cn(
              'grid h-9 min-w-9 place-items-center rounded-[10px] border px-3 text-xs font-bold transition',
              page === pageNumber
                ? 'border-[#0f5a3a] bg-[#0f5a3a] text-white'
                : 'border-[#d9ddd2] text-[#101511] hover:bg-[#f4f6f0]'
            )}
          >
            {pageNumber}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="h-9 rounded-[10px] border border-[#d9ddd2] px-3 text-xs font-bold text-[#101511] transition hover:bg-[#f4f6f0] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function getVisiblePages(page: number, totalPages: number) {
  const windowSize = 5;
  const halfWindow = Math.floor(windowSize / 2);
  let start = Math.max(1, page - halfWindow);
  const end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delayMs);
    return () => window.clearTimeout(timeoutId);
  }, [delayMs, value]);

  return debouncedValue;
}

function useInlineTargetDialog() {
  const router = useRouter();
  const { communityStore } = useStores();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postOpen, setPostOpen] = useState(false);
  const [selectedResearch, setSelectedResearch] = useState<any | null>(null);
  const [researchOpen, setResearchOpen] = useState(false);
  const [notFoundMessage, setNotFoundMessage] = useState('');

  const openTarget = async (targetType: 'CommunityPost' | 'Research', targetId: string) => {
    if (!targetId) return;

    if (targetType === 'Research') {
      const result = await communityStore.getResearchDetail(targetId);
      if (result?.ok) {
        const research = (result as any).data as ResearchDetail;
        setSelectedResearch({
          type: research.evidence_type || 'Research explained',
          title: research.title || 'Research summary',
          summary: research.summary || research.description || research.content || '',
          found: research.found || '',
          studied: research.studied || '',
          limitations: research.limitations || '',
          source: research.source || '',
          community: (research as any).community?.community_name || '',
          research_link: research.research_link || '',
        });
        setResearchOpen(true);
      }
      return;
    }

    const result = await communityStore.getCommunityPostDetail(targetId);
    if (result?.ok) {
      setSelectedPost((result as any).data as Post);
      setNotFoundMessage('');
    } else {
      setSelectedPost(null);
      setNotFoundMessage('This post is private, unavailable, or you do not have access to it.');
    }
    setPostOpen(true);
  };

  const openHref = (href: string) => {
    const postMatch = href.match(/[?&]post=([^&]+)/);
    const researchMatch = href.match(/[?&]research=([^&]+)/);
    if (postMatch?.[1]) {
      openTarget('CommunityPost', decodeURIComponent(postMatch[1]));
      return;
    }
    if (researchMatch?.[1]) {
      openTarget('Research', decodeURIComponent(researchMatch[1]));
      return;
    }
    if (href && href !== '/notifications') {
      router.push(href);
    }
  };

  const reactToPost = async (postId: string, reaction: 'Like' | 'Dislike') => {
    const result = await communityStore.postLikeDislike({ post: postId, reaction_type: reaction });
    if (result?.ok && selectedPost?.id === postId) {
      setSelectedPost(applyPostReaction(selectedPost, reaction));
      showToast('Post liked.', 'success');
    } else {
      showToast('Unable to update reaction. Please try again.', 'error');
    }
  };

  return {
    openTarget,
    openHref,
    node: (
      <>
        <PostDialog
          post={selectedPost}
          open={postOpen}
          onClose={() => setPostOpen(false)}
          onReact={reactToPost}
          notFoundMessage={notFoundMessage}
        />
        <ResearchSummaryDialog
          summary={selectedResearch}
          open={researchOpen}
          onClose={() => setResearchOpen(false)}
        />
      </>
    ),
  };
}

function formatDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
