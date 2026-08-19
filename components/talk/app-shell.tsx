'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  FaChartLine,
  FaChevronDown,
  FaClock,
  FaPen,
  FaRegBell,
  FaRegBookmark,
  FaSearch,
  FaTimes,
} from 'react-icons/fa';
import { FaBars } from 'react-icons/fa6';
import { useEffect, useMemo, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useStores } from '@/models';
import { Images } from '@/public';
import { isCommunityOwner } from './community-access';
import { CreatePostDialog } from './create-post-dialog';
import { toPlainList } from './mst-snapshot';
import { showToast, ToastViewport } from './toast-message';
import type { Community, Post, ResearchDetail } from './types';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Communities', href: '/community' },
  { label: 'Research', href: '/latest-research' },
];

type SearchHistoryItem = {
  id?: string | null;
  query?: string | null;
  results_count?: number | null;
};

type GlobalSearchResults = {
  query?: string;
  communities?: Community[];
  posts?: Post[];
  research?: ResearchDetail[];
  results_count?: number;
};

const isPublicPath = (pathname: string) =>
  ['/', '/home', '/login', '/signup', '/community'].includes(pathname) ||
  pathname.startsWith('/community/');

export const AppShell = observer(({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { communityStore, notificationStore, userStore } = useStores();
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<GlobalSearchResults | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const desktopProfileRef = useRef<HTMLDivElement | null>(null);
  const mobileProfileRef = useRef<HTMLDivElement | null>(null);
  const searchRequestIdRef = useRef(0);
  const user = userStore.loggedInUserData?.user;
  const isLoggedIn = Boolean(userStore.is_logged_in);
  const currentUserId = user?.id || userStore.userData?.id || '';
  const visibleNavItems = useMemo(
    () => (isLoggedIn ? navItems : navItems.filter((item) => ['/', '/community'].includes(item.href))),
    [isLoggedIn]
  );
  const communities = useMemo(
    () => toPlainList<Community>(communityStore.communityData?.results),
    [communityStore.communityData?.results]
  );
  const postableCommunities = useMemo(
    () =>
      communities.filter(
        (community) => {
          if (community.is_archived) return false;
          if (community.posting_paused_until) {
            const pausedUntil = new Date(community.posting_paused_until);
            if (!Number.isNaN(pausedUntil.getTime()) && pausedUntil > new Date() && !isCommunityOwner(community, currentUserId)) {
              return false;
            }
          }
          return (
            community.commmunity_type === 'Public' ||
            isCommunityOwner(community, currentUserId) ||
            community.membership_status === 'Approved'
          );
        }
      ),
    [communities, currentUserId]
  );

  useEffect(() => {
    if (!isLoggedIn && !isPublicPath(pathname)) {
      router.replace('/');
      setMenuOpen(false);
    }
    setProfileOpen(false);
  }, [isLoggedIn, pathname, router]);

  useEffect(() => {
    if (isLoggedIn && !communityStore.communityData) {
      communityStore.getCommunity();
    }
  }, [communityStore, isLoggedIn]);

  useEffect(() => {
    if (!profileOpen) return;

    const closeProfileOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      const clickedDesktopProfile = desktopProfileRef.current?.contains(target);
      const clickedMobileProfile = mobileProfileRef.current?.contains(target);

      if (!clickedDesktopProfile && !clickedMobileProfile) {
        setProfileOpen(false);
      }
    };

    const closeProfileOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeProfileOnOutsideClick);
    document.addEventListener('keydown', closeProfileOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeProfileOnOutsideClick);
      document.removeEventListener('keydown', closeProfileOnEscape);
    };
  }, [profileOpen]);

  const logout = async () => {
    setProfileOpen(false);
    await userStore.logoutUser();
    router.push('/login');
  };

  const openCreatePost = () => {
    setCreateOpen(true);
  };

  const refreshAfterCreate = () => {
    window.dispatchEvent(new Event('talk:post-created'));
    router.refresh();
  };

  const isActivePath = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href));
  const savedActive = isActivePath('/saved');
  const notificationsActive = isActivePath('/notifications');
  const unreadNotificationCount = notificationStore.unreadCount || 0;
  const unreadNotificationLabel = unreadNotificationCount > 99 ? '99+' : String(unreadNotificationCount);

  useEffect(() => {
    if (isLoggedIn) {
      notificationStore.getNotifications({ page: 1, page_size: 1 });
    }
  }, [isLoggedIn, notificationStore]);

  useEffect(() => {
    if (!searchFocused || !isLoggedIn) return;

    communityStore.getSearchHistory({ page_size: 5 }).then((result: any) => {
      if (result?.ok) {
        setSearchHistory(toPlainList<SearchHistoryItem>(result.data?.results ?? result.data));
      }
    });

    communityStore.getTrendingSearches({ page_size: 5 }).then((result: any) => {
      const searches = toPlainList<string>(result?.data?.results).filter(Boolean);
      if (result?.ok) {
        setTrendingSearches(searches);
      }
    });
  }, [communityStore, isLoggedIn, searchFocused]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchFocused) return;
    if (!debouncedSearchQuery) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }

    const requestId = ++searchRequestIdRef.current;
    setSearchLoading(true);
    communityStore.globalSearch({ q: debouncedSearchQuery }).then((result: any) => {
      if (requestId !== searchRequestIdRef.current) return;
      if (result?.ok) {
        setSearchResults(result.data);
      } else {
        setSearchResults(null);
      }
      setSearchLoading(false);
    });
  }, [communityStore, debouncedSearchQuery, searchFocused]);

  const refreshSearchHistory = async () => {
    const result = await communityStore.getSearchHistory({ page_size: 5 });
    if (result?.ok) {
      setSearchHistory(toPlainList<SearchHistoryItem>((result as any).data?.results ?? (result as any).data));
    }
  };

  const commitSearch = async (query: string) => {
    const nextQuery = query.trim();
    if (!nextQuery) return;
    setSearchQuery(nextQuery);
    const requestId = ++searchRequestIdRef.current;
    setSearchLoading(true);
    const result = await communityStore.globalSearch({ q: nextQuery, record: 1 });
    if (requestId === searchRequestIdRef.current) {
      setSearchResults(result?.ok ? (result as any).data : null);
      setSearchLoading(false);
    }
    await refreshSearchHistory();
  };

  const removeSearchHistoryItem = async (historyId?: string | null) => {
    if (!historyId) return;
    const result = await communityStore.deleteSearchHistory(historyId);
    if (result?.ok) {
      setSearchHistory((items) => items.filter((item) => item.id !== historyId));
    }
  };

  const openSearchTarget = (href: string) => {
    setSearchFocused(false);
    setSearchQuery('');
    setSearchResults(null);
    router.push(href);
  };

  const resultSections = [
    {
      label: 'Communities',
      items: toPlainList<Community>(searchResults?.communities),
      getTitle: (item: Community) => item.community_name || 'Community',
      getDetail: (item: Community) => item.description || 'Community space',
      getHref: (item: Community) => `/community/${item.id}`,
    },
    {
      label: 'Posts',
      items: toPlainList<Post>(searchResults?.posts),
      getTitle: (item: Post) => item.research_title || item.content || 'Post',
      getDetail: (item: Post) => {
        const community = typeof item.community === 'object' ? item.community?.community_name : '';
        return community || item.content_type || 'Post';
      },
      getHref: (item: Post) => `/?post=${item.id}`,
    },
    {
      label: 'Research',
      items: toPlainList<ResearchDetail>(searchResults?.research),
      getTitle: (item: ResearchDetail) => item.title || 'Research summary',
      getDetail: (item: ResearchDetail) => item.summary || item.description || item.source || 'Research',
      getHref: (item: ResearchDetail) => `/?research=${item.id}`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f2] text-[#20231f]">
      <header className="sticky top-0 z-40 min-h-[76px] border-b border-[#e7e9e3] bg-[#faf8f2]/95 shadow-[0_3px_14px_rgba(44,55,45,0.04)] backdrop-blur">
        <div className="mx-auto grid min-h-[76px] w-full max-w-[1360px] grid-cols-[auto_1fr_auto] items-center gap-3 px-4 sm:px-0 lg:grid-cols-[auto_auto_minmax(320px,1fr)_auto] lg:gap-7">
          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d9ddd2] bg-white lg:hidden"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>

          <Link
            href="/"
            className="flex shrink-0 items-center text-[24px] font-extrabold tracking-[-0.04em] !text-[#0f5a3a] sm:text-[28px]"
          >
            TalkHealing
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {visibleNavItems.map((item) => {
              const active = isActivePath(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex min-h-11 items-center text-md font-bold transition hover:text-[#0f5a3a]',
                    active ? '!text-[#0f5a3a]' : 'text-[#20231f]'
                  )}
                  style={active ? { color: '#0f5a3a' } : undefined}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 h-[2px] w-full bg-[#0f5a3a]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {isLoggedIn && (
            <div
              className="relative hidden w-full max-w-[552px] justify-self-center lg:block"
              onFocus={() => setSearchFocused(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setSearchFocused(false);
                }
              }}
            >
              <div
                className={cn(
                  'relative z-10 flex h-11 items-center bg-white px-4 transition',
                  searchFocused
                    ? 'rounded-t-[10px] border border-b-0 border-[#0f5a3a] text-[#20231f]'
                    : 'rounded-[10px]  border border-[#d9ddd2] text-[#20231f]'
                )}
              >
                <FaSearch size={19} className="shrink-0 text-[#687068]" />
                <Input
                  className={cn(
                    'h-10 border-none bg-transparent px-2 text-base shadow-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0',
                    searchFocused ? 'text-[#20231f] placeholder:text-[#687068]' : 'placeholder:text-[#8a918b]'
                  )}
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitSearch(searchQuery);
                    }
                  }}
                  placeholder="Search posts, communities, or research"
                  aria-label="Search posts, communities, or research"
                />
              </div>

              {searchFocused && (
                <div className="absolute left-0 right-0 top-11 z-50 h-[520px] overflow-y-auto rounded-b-[10px] border border-t-0 border-[#0f5a3a] bg-white px-5 pb-5 pt-4 text-[#20231f] shadow-[0_18px_34px_rgba(36,53,39,0.16)]">
                  {searchQuery.trim() ? (
                    <>
                      <p className="mb-3 text-sm font-bold text-[#687068]">
                        {searchLoading ? 'Searching' : `Results for "${searchQuery.trim()}"`}
                      </p>
                      <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
                        {resultSections.map((section) => (
                          <div key={section.label}>
                            {section.items.length > 0 && (
                              <>
                                <p className="mb-1 px-2 text-xs font-bold uppercase tracking-wide text-[#8a918b]">
                                  {section.label}
                                </p>
                                <div className="space-y-1">
                                  {section.items.map((item) => (
                                    <button
                                      key={`${section.label}-${item.id}`}
                                      type="button"
                                      className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left hover:bg-[#eef2e8]"
                                      onClick={() => {
                                        commitSearch(searchQuery);
                                        openSearchTarget(section.getHref(item));
                                      }}
                                    >
                                      <FaSearch size={15} className="shrink-0 text-[#0f5a3a]" />
                                      <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold text-[#20231f]">
                                          {section.getTitle(item)}
                                        </span>
                                        <span className="block truncate text-xs text-[#687068]">
                                          {section.getDetail(item)}
                                        </span>
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                        {!searchLoading && searchResults && resultSections.every((section) => section.items.length === 0) && (
                          <p className="rounded-[10px] bg-[#f4f6f0] px-3 py-4 text-sm font-semibold text-[#687068]">
                            No posts, communities, or research matched this search.
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mb-3 text-sm font-bold text-[#687068]">Recent</p>
                      <div className="space-y-1">
                        {searchHistory.length > 0 ? (
                          searchHistory.map((item) => (
                            <div
                              key={item.id || item.query}
                              className="flex min-h-10 items-center gap-2 rounded-[10px] px-2 hover:bg-[#eef2e8]"
                            >
                              <button
                                type="button"
                                className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left text-sm"
                                onClick={() => commitSearch(item.query || '')}
                              >
                                <FaClock size={18} className="shrink-0 text-[#687068]" />
                                <span className="flex-1 truncate">{item.query}</span>
                              </button>
                              <button
                                type="button"
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#687068] hover:bg-white hover:text-[#0f5a3a]"
                                aria-label={`Remove ${item.query} from search history`}
                                onClick={() => removeSearchHistoryItem(item.id)}
                              >
                                <FaTimes size={15} />
                              </button>
                            </div>
                          ))
                        ) : (
                          <p className="px-2 py-2 text-sm text-[#687068]">No recent searches yet.</p>
                        )}
                      </div>

                      {trendingSearches.length > 0 && (
                        <>
                          <p className="mb-3 mt-5 text-sm font-bold text-[#687068]">Trending</p>
                          <div className="space-y-1">
                            {trendingSearches.map((item) => (
                              <button
                                key={item}
                                type="button"
                                className="flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-[10px] px-2 text-left hover:bg-[#eef2e8]"
                                onClick={() => commitSearch(item)}
                              >
                                <FaChartLine size={19} className="text-[#0f5a3a]" />
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-semibold text-[#20231f]">
                                    {item}
                                  </span>
                                  <span className="block truncate text-xs text-[#687068]">
                                    Popular across TalkHealing
                                  </span>
                                </span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {!isLoggedIn && <div className="hidden lg:block" />}

          {isLoggedIn ? (
            <>
              <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
                <Link
                  href="/saved"
                  className={cn(
                    'group inline-flex h-11 w-11 items-center justify-center rounded-full bg-transparent transition hover:bg-[#eef2e8] hover:text-[#0f5a3a]',
                    savedActive && 'text-[#0f5a3a]'
                  )}
                  aria-label="Saved items"
                >
                  <FaRegBookmark size={20} className="transition group-hover:text-[#0f5a3a]" />
                </Link>
                <Link
                  href="/notifications"
                  className={cn(
                    'group relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-transparent transition hover:bg-[#eef2e8] hover:text-[#0f5a3a]',
                    notificationsActive && 'text-[#0f5a3a]'
                  )}
                  aria-label="Notifications"
                >
                  <FaRegBell size={20} className="transition group-hover:text-[#0f5a3a]" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute right-1 top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full border-2 border-[#faf8f2] bg-[#0f5a3a] px-1 text-[10px] font-bold text-white">
                      {unreadNotificationLabel}
                    </span>
                  )}
                </Link>
                <div className="relative" ref={desktopProfileRef}>
                  <button
                    type="button"
                    className="flex min-h-11 group-hover:text-[#0f5a3a] hover:text-[#0f5a3a] cursor-pointer items-center gap-2 rounded-full bg-transparent px-2 py-1 transition hover:bg-[#eef2e8]"
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    onClick={() => setProfileOpen((open) => !open)}
                  >
                    <img
                      src={user?.avatar || Images.default_profile_avatar}
                      alt={user?.full_name || 'Profile'}
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                    <span className="max-w-[140px] truncate whitespace-nowrap text-sm font-semibold">
                      {user?.full_name || 'Profile'}
                    </span>
                    <FaChevronDown
                      size={18}
                      className={cn('shrink-0 transition-transform', profileOpen && 'rotate-180')}
                    />
                  </button>
                  <div
                    className={cn(
                      'absolute right-0 top-12 w-48 rounded-[14px] border border-[#d9ddd2] bg-white p-2 shadow-[0_16px_40px_rgba(36,53,39,0.12)] transition',
                      profileOpen
                        ? 'visible opacity-100'
                        : 'invisible pointer-events-none opacity-0'
                    )}
                    role="menu"
                  >
                    <Link
                      className="block rounded-[10px] px-3 py-2 text-sm hover:bg-[#eef2e8]"
                      href="/user-profile"
                      onClick={() => setProfileOpen(false)}
                      role="menuitem"
                    >
                      Profile
                    </Link>
                    <Link
                      className="block rounded-[10px] px-3 py-2 text-sm hover:bg-[#eef2e8]"
                      href="/settings"
                      onClick={() => setProfileOpen(false)}
                      role="menuitem"
                    >
                      Settings
                    </Link>
                    <button
                      className="block w-full rounded-[10px] px-3 py-2 !text-[#e51010] text-left text-sm hover:bg-[#eef2e8]"
                      onClick={logout}
                      role="menuitem"
                    >
                      Logout
                    </button>
                  </div>
                </div>
                <Button
                  type="button"
                  className="h-11 cursor-pointer px-5 text-base text-white shadow-[0_5px_13px_rgba(15,90,58,0.16)]"
                  onClick={openCreatePost}
                >
                  <FaPen size={19} />
                  Create a post
                </Button>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-1 lg:hidden">
                <Link
                  href="/saved"
                  className={cn(
                    'group inline-flex h-11 w-11 items-center justify-center rounded-full bg-transparent hover:bg-[#eef2e8] hover:text-[#0f5a3a]',
                    savedActive && 'text-[#0f5a3a]'
                  )}
                  aria-label="Saved items"
                >
                  <FaRegBookmark size={18} className="transition group-hover:text-[#0f5a3a]" />
                </Link>
                <Link
                  href="/notifications"
                  className={cn(
                    'group relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-transparent hover:bg-[#eef2e8] hover:text-[#0f5a3a]',
                    notificationsActive && 'text-[#0f5a3a]'
                  )}
                  aria-label="Notifications"
                >
                  <FaRegBell size={18} className="transition group-hover:text-[#0f5a3a]" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute right-1 top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full border-2 border-[#faf8f2] bg-[#0f5a3a] px-1 text-[10px] font-bold text-white">
                      {unreadNotificationLabel}
                    </span>
                  )}
                </Link>
                <div className="relative" ref={mobileProfileRef}>
                  <button
                    type="button"
                    className="flex min-h-11 group-hover:text-[#0f5a3a] hover:text-[#0f5a3a] cursor-pointer items-center gap-2 rounded-full bg-transparent px-1.5 py-1 hover:bg-[#eef2e8]"
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    onClick={() => setProfileOpen((open) => !open)}
                  >
                    <img
                      src={user?.avatar || Images.default_profile_avatar}
                      alt={user?.full_name || 'Profile'}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">
                      {user?.full_name || 'Profile'}
                    </span>
                  </button>
                  <div
                    className={cn(
                      'absolute right-0 top-12 w-48 rounded-[14px] border border-[#d9ddd2] bg-white p-2 shadow-[0_16px_40px_rgba(36,53,39,0.12)] transition',
                      profileOpen
                        ? 'visible opacity-100'
                        : 'invisible pointer-events-none opacity-0'
                    )}
                    role="menu"
                  >
                    <Link
                      className="block rounded-[10px] px-3 py-2 text-sm hover:bg-[#eef2e8]"
                      href="/user-profile"
                      onClick={() => setProfileOpen(false)}
                      role="menuitem"
                    >
                      Profile
                    </Link>
                    <Link
                      className="block rounded-[10px] px-3 py-2 text-sm hover:bg-[#eef2e8]"
                      href="/settings"
                      onClick={() => setProfileOpen(false)}
                      role="menuitem"
                    >
                      Settings
                    </Link>
                    <button
                      className="block w-full rounded-[10px] px-3 py-2 text-left !text-[#e51010] text-sm hover:bg-[#eef2e8]"
                      onClick={logout}
                      role="menuitem"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="ml-auto hidden gap-2 sm:flex">
              <Button variant="outline" size="sm" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="sm" className='!text-white' asChild>
                <Link href="/signup">Sign up</Link>
              </Button>
            </div>
          )}
        </div>

        {menuOpen && (
          <div className="absolute left-0 right-0 top-full z-50 border-t border-[#e7e9e3] bg-[#faf8f2]/98 px-4 py-3 shadow-[0_16px_34px_rgba(36,53,39,0.12)] backdrop-blur lg:hidden">
            <div className="flex flex-col gap-2">
              {visibleNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-[10px] px-3 py-2 text-sm font-bold hover:bg-[#eef2e8]"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {!isLoggedIn && (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Button variant="outline" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/signup">Sign up</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="pb-24 sm:pb-8">{children}</main>

      <CreatePostDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        communities={postableCommunities}
        onCreated={() => {
          refreshAfterCreate();
          showToast('Post shared.', 'success');
        }}
        initialMode="text"
      />
      <ToastViewport />
    </div>
  );
});
