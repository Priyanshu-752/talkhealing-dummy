'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FaBookmark, FaFlask, FaHeartbeat, FaLayerGroup, FaRegBookmark, FaShieldAlt, FaUsers } from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useStores } from '@/models';
import { BrowsePageShell } from './browse-page-shell';
import { isCommunityOwner } from './community-access';
import { CreatePostDialog } from './create-post-dialog';
import { InlineLoadingSkeleton, ResearchListSkeleton } from './loading-skeletons';
import { LoginRequiredDialog } from './login-required-dialog';
import { toPlainList } from './mst-snapshot';
import { ResearchSummaryDialog } from './research-summary-dialog';
import { sampleCommunities } from './sample-data';
import { showToast } from './toast-message';
import type { Community } from './types';

type ResearchItem = {
  id?: string;
  type: 'Clinical study' | 'Patient experience' | 'Evidence review';
  title: string;
  description: string;
  topic: string;
  summary: string;
  found: string;
  studied: string;
  limitations: string;
  source: string;
  researchLink?: string;
  isSaved?: boolean;
  savedItemId?: string | null;
};

type ResearchSummary = Omit<ResearchItem, 'description' | 'type'> & {
  type: ResearchItem['type'] | 'Systematic review';
  community: string;
  researchLink?: string;
};

type ResearchPageResult = {
  data?: {
    count?: number;
    next?: string | null;
    results?: unknown;
  };
};

const RESEARCH_PAGE_SIZE = 10;

const healthTopics = [
  'All health',
  'Heart Health',
  'Diabetes',
  'Mental wellbeing',
  'Cancer care',
  'Chronic pain',
];

const evidenceTopics = [
  'All evidence',
  'Reviews',
  'Clinical studies',
  'Patient experience',
];

const researchItems: ResearchItem[] = [
  {
    type: 'Clinical study',
    title: 'Sleep routines and day-to-day glucose patterns',
    description: 'This summary explores what researchers observed and why the study cannot prove that one caused the other.',
    topic: 'Diabetes',
    summary: 'People who kept steadier sleep routines often described steadier day-to-day energy and glucose habits, but the study could not prove cause and effect.',
    found: 'Sleep timing, meal rhythm, and glucose tracking appeared connected in participant routines.',
    studied: 'Adults managing diabetes who were tracking sleep or glucose patterns.',
    limitations: 'Observed patterns cannot show that sleep changes directly caused glucose changes.',
    source: 'Representative source metadata - Diabetes community',
  },
  {
    type: 'Patient experience',
    title: 'What makes online peer support feel safe and useful',
    description: 'Participants described the importance of empathy, privacy, and being able to participate at their own pace.',
    topic: 'Mental Wellbeing',
    summary: 'Participants valued peer spaces that felt respectful, private, and flexible enough to join without pressure.',
    found: 'Empathy, privacy, moderation, and pacing shaped whether support felt useful.',
    studied: 'People using online support spaces for mental wellbeing and long-term health concerns.',
    limitations: 'Experiences varied by community design, moderation, and personal comfort with sharing.',
    source: 'Representative source metadata - Mental Wellbeing community',
  },
  {
    type: 'Evidence review',
    title: 'Support needs when fatigue continues after treatment',
    description: 'A review of how people describe persistent fatigue and the different kinds of practical support they value.',
    topic: 'Cancer Care',
    summary: 'People with persistent fatigue often wanted practical planning help, validation, and support that adapted as energy changed.',
    found: 'Flexible activity plans, workplace support, and peer understanding were common themes.',
    studied: 'Adults describing ongoing fatigue after cancer treatment across qualitative studies.',
    limitations: 'Review findings describe common experiences, not a single plan that works for everyone.',
    source: 'Representative source metadata - Cancer Care community',
  },
  {
    type: 'Patient experience',
    title: 'Talking about fluctuating pain with family and friends',
    description: 'Interview participants shared what helped others understand that pain can change from one day to the next.',
    topic: 'Chronic Pain',
    summary: 'People described needing language that helped loved ones understand changing pain without having to justify every difficult day.',
    found: 'Clear examples, flexible plans, and belief from others reduced pressure in daily life.',
    studied: 'Interview participants living with chronic or fluctuating pain.',
    limitations: 'The study reflects personal accounts and cannot predict every relationship or family context.',
    source: 'Representative source metadata - Chronic Pain community',
  },
  {
    type: 'Clinical study',
    title: 'Walking confidence during recovery after a heart event',
    description: 'Researchers followed a small group over time to understand confidence, activity, and the questions that remain.',
    topic: 'Heart Health',
    summary: 'Walking confidence appeared to grow with supervised activity, reassurance, and gradual goals during recovery.',
    found: 'Small milestones and supportive check-ins helped some participants feel safer becoming active.',
    studied: 'Adults recovering after a heart event and rebuilding everyday activity.',
    limitations: 'A small group over time can suggest patterns but cannot prove what will help every person.',
    source: 'Representative source metadata - Heart Health community',
  },
];

const featuredSummary: ResearchSummary = {
  type: 'Systematic review',
  title: 'How people experience support during cardiac rehabilitation',
  topic: 'Heart Health',
  community: 'Heart Health',
  summary:
    'Across the studies included in this representative design summary, people often valued encouragement that respected their pace and circumstances.',
  found:
    'Peer connection, practical guidance, and flexible support appeared repeatedly in participant accounts.',
  studied:
    'Adults taking part in cardiac rehabilitation across several qualitative studies.',
  limitations:
    'Experiences varied widely, and qualitative findings cannot predict what will help every person.',
  source: 'Representative source metadata - Heart Health community',
};

function ResearchTypeIcon({ type }: { type: ResearchItem['type'] }) {
  if (type === 'Clinical study') return <FaFlask size={15} />;
  if (type === 'Patient experience') return <FaUsers size={15} />;
  return <span className="text-[15px] leading-none">▰</span>;
}

function ResearchTypeLabel({ type }: { type: ResearchItem['type'] }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#af765c]">
      <ResearchTypeIcon type={type} />
      {type}
    </span>
  );
}

function mapEvidenceType(value?: string | null): ResearchItem['type'] {
  if (value === 'Clinical study') return 'Clinical study';
  if (value === 'Patient experience') return 'Patient experience';
  return 'Evidence review';
}

function getEvidenceTypeParam(topic: string) {
  if (topic === 'Clinical studies') return 'Clinical study';
  if (topic === 'Patient experience') return 'Patient experience';
  if (topic === 'Reviews') return 'Evidence review';
  return '';
}

function mapResearchRows(rows: unknown): ResearchItem[] {
  return toPlainList<any>(rows).map((research) => ({
    id: research.id,
    type: mapEvidenceType(research.evidence_type),
    title: research.title || 'Untitled research',
    description: research.description || research.summary || '',
    topic: research.community?.community_name || 'General',
    summary: research.summary || research.content || '',
    found: research.found || '',
    studied: research.studied || '',
    limitations: research.limitations || '',
    source: research.source || research.community?.community_name || 'Public research',
    researchLink: research.research_link || '',
    isSaved: Boolean(research.is_saved),
    savedItemId: research.saved_item_id || null,
  }));
}

export const LatestResearchPage = observer(() => {
  const { communityStore, userStore } = useStores();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeHealthTopic, setActiveHealthTopic] = useState('All health');
  const [activeEvidenceTopic, setActiveEvidenceTopic] = useState('All evidence');
  const [selectedSummary, setSelectedSummary] = useState<ResearchSummary | null>(null);
  const [researchDraft, setResearchDraft] = useState<ResearchSummary | null>(null);
  const [apiResearchItems, setApiResearchItems] = useState<ResearchItem[]>([]);
  const [researchLoading, setResearchLoading] = useState(true);
  const [researchLoadFailed, setResearchLoadFailed] = useState(false);
  const [researchPage, setResearchPage] = useState(1);
  const [researchCount, setResearchCount] = useState(0);
  const [hasMoreResearch, setHasMoreResearch] = useState(false);
  const [loadingMoreResearch, setLoadingMoreResearch] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const researchRequestIdRef = useRef(0);
  const currentUserId = userStore.loggedInUserData?.user?.id || userStore.userData?.id || '';
  const communities = useMemo(
    () => toPlainList<Community>(communityStore.communityData?.results),
    [communityStore.communityData?.results]
  );
  const postableCommunities = useMemo(
    () =>
      (communities.length ? communities : sampleCommunities).filter(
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
  const displayResearchItems = researchLoadFailed && !debouncedSearch ? researchItems : apiResearchItems;
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return displayResearchItems.filter((item) => {
      const matchesSearch = !query || [
        item.title,
        item.description,
        item.topic,
        item.type,
        item.summary,
        item.found,
        item.studied,
        item.limitations,
        item.source,
      ].join(' ').toLowerCase().includes(query);
      const matchesHealth =
        activeHealthTopic === 'All health' ||
        item.topic.toLowerCase() === activeHealthTopic.toLowerCase();
      const matchesEvidence =
        activeEvidenceTopic === 'All evidence' ||
        (activeEvidenceTopic === 'Reviews' && item.type === 'Evidence review') ||
        (activeEvidenceTopic === 'Clinical studies' && item.type === 'Clinical study') ||
        (activeEvidenceTopic === 'Patient experience' && item.type === 'Patient experience');
      return matchesSearch && matchesHealth && matchesEvidence;
    });
  }, [activeEvidenceTopic, activeHealthTopic, displayResearchItems, search]);
  const initialCommunityId = useMemo(() => {
    if (!researchDraft) return '';
    const topic = researchDraft.topic.toLowerCase();
    return (
      postableCommunities.find((community) => {
        const name = (community.community_name || '').toLowerCase();
        return name === topic || name.includes(topic) || topic.includes(name);
      })?.id || ''
    );
  }, [postableCommunities, researchDraft]);

  useEffect(() => {
    if (userStore.is_logged_in && !communityStore.communityData) {
      communityStore.getCommunity();
    }
  }, [communityStore, userStore.is_logged_in]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const loadResearchPage = useCallback(async (nextPage: number, append: boolean) => {
    const requestId = ++researchRequestIdRef.current;
    const evidenceType = getEvidenceTypeParam(activeEvidenceTopic);
    const result = await communityStore.getResearch({
      page: nextPage,
      page_size: RESEARCH_PAGE_SIZE,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(evidenceType ? { type: evidenceType } : {}),
    });
    const pageData = (result as ResearchPageResult)?.data;
    if (requestId !== researchRequestIdRef.current) return;

    if (!result?.ok) {
      setResearchLoadFailed(true);
      return;
    }

    const nextResearchItems = mapResearchRows(pageData?.results);
    setApiResearchItems((current) => {
      if (!append) return nextResearchItems;
      const seen = new Set(current.map((research) => research.id || research.title));
      return [...current, ...nextResearchItems.filter((research) => {
        const key = research.id || research.title;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })];
    });
    setResearchCount(typeof pageData?.count === 'number' ? pageData.count : nextResearchItems.length);
    setHasMoreResearch(Boolean(pageData?.next));
    setResearchPage(nextPage);
    setResearchLoadFailed(false);
  }, [activeEvidenceTopic, communityStore, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;

    setResearchLoading(true);
    loadResearchPage(1, false)
      .catch(() => {
        if (!cancelled) setResearchLoadFailed(true);
      })
      .finally(() => {
        if (!cancelled) setResearchLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadResearchPage]);

  const loadMoreResearch = useCallback(async () => {
    if (loadingMoreResearch || !hasMoreResearch) return;
    setLoadingMoreResearch(true);
    try {
      await loadResearchPage(researchPage + 1, true);
    } finally {
      setLoadingMoreResearch(false);
    }
  }, [hasMoreResearch, loadResearchPage, loadingMoreResearch, researchPage]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMoreResearch) return;
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMoreResearch();
    }, { rootMargin: '240px' });
    intersectionObserver.observe(node);
    return () => intersectionObserver.disconnect();
  }, [hasMoreResearch, loadMoreResearch]);

  const openResearchPost = (summary?: ResearchSummary | null) => {
    if (!userStore.is_logged_in) {
      setLoginOpen(true);
      return;
    }
    setResearchDraft(summary || null);
    setCreateOpen(true);
  };

  const handleResearchCreated = () => {
    window.dispatchEvent(new Event('talk:post-created'));
    const evidenceType = getEvidenceTypeParam(activeEvidenceTopic);
    communityStore.getResearch({
      page: 1,
      page_size: RESEARCH_PAGE_SIZE,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(evidenceType ? { type: evidenceType } : {}),
    }).then((result: any) => {
      if (!result?.ok) {
        showToast('Research shared, but the list could not refresh.', 'error');
        return;
      }
      setApiResearchItems(mapResearchRows(result.data?.results));
      setResearchCount(typeof result.data?.count === 'number' ? result.data.count : toPlainList<any>(result.data?.results).length);
      setHasMoreResearch(Boolean(result.data?.next));
      setResearchPage(1);
      setResearchLoadFailed(false);
      showToast('Research shared.', 'success');
    });
  };

  const handleSaveResearch = async (item: ResearchItem) => {
    if (!userStore.is_logged_in) {
      setLoginOpen(true);
      return;
    }
    if (!item.id) return;

    const result = item.savedItemId
      ? await communityStore.deleteSavedItem(item.savedItemId)
      : await communityStore.saveItem('Research', item.id);

    if (!result?.ok) {
      showToast(item.savedItemId ? 'Unable to unsave this research.' : 'Unable to save this research.', 'error');
      return;
    }
    setApiResearchItems((items) =>
      items.map((research) =>
        research.id === item.id
          ? {
              ...research,
              isSaved: !item.savedItemId,
              savedItemId: item.savedItemId ? null : (result as any).data?.id || null,
            }
          : research
      )
    );
    showToast(item.savedItemId ? 'Research removed from saved.' : 'Research saved.', 'success');
  };

  return (
    <BrowsePageShell
      title={<>Research, made easier to<br className="hidden sm:block" /> understand</>}
      description="Explore health studies through clear, patient-friendly summaries, then discuss what they mean with people who share the experience."
      searchPlaceholder="Search a condition, treatment, or topic"
      topicGroups={[
        {
          id: 'health',
          topics: healthTopics,
          activeTopic: activeHealthTopic,
          onTopicChange: setActiveHealthTopic,
          ariaLabel: 'Health filters',
        },
        {
          id: 'evidence',
          topics: evidenceTopics,
          activeTopic: activeEvidenceTopic,
          onTopicChange: setActiveEvidenceTopic,
          ariaLabel: 'Evidence filters',
        },
      ]}
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
        <main className="min-w-0">
          <Card className="mb-8 overflow-hidden">
            <div className="grid min-h-[268px] md:grid-cols-[43%_57%]">
              <div className="grid place-items-center bg-gradient-to-br from-[#e6eee5] via-[#e9efdf] to-[#f7e5d7] p-8 text-[#247353]">
                <FaHeartbeat size={67} />
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-8">
                <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold text-[#af765c]">
                  <span className="text-[#b17a5e]">▰</span> Featured systematic review
                </span>
                <h2 className="max-w-[560px] text-[25px] !font-bold leading-[1.15] tracking-[-0.025em] text-[#20231f] sm:text-[28px]">
                  How people experience support during cardiac rehabilitation
                </h2>
                <p className="mt-3 max-w-[560px] text-sm leading-6 text-[#687068]">
                  A plain-language look at common barriers, the value of peer encouragement, and why support needs differ from person to person.
                </p>
                <p className="mt-3 text-xs text-[#879087]">Representative research summary · Heart Health</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" className='!font-semibold' onClick={() => setSelectedSummary(featuredSummary)}>Read summary</Button>
                    <Button size="sm" variant="outline" className='!font-semibold' onClick={() => setLoginOpen(true)}>
                    <FaRegBookmark size={16} /> Save
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Latest research summaries</h2>
              <p className="mt-1 text-sm text-[#7a827b]">Built to help patients understand the question, findings, and limits.</p>
            </div>
            <span className="shrink-0 text-sm text-[#7a827b]">
              {filteredItems.length}{hasMoreResearch ? '+' : ''} of {researchCount || filteredItems.length} summaries
            </span>
          </div>

          {researchLoading ? (
            <ResearchListSkeleton />
          ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <Card key={item.id || item.title} className="p-5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(36,53,39,0.1)] sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <ResearchTypeLabel type={item.type} />
                    <h3 className="mt-2 text-[17px] font-bold leading-6 text-[#20231f]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#687068]">{item.description}</p>
                    <p className="mt-3 text-xs text-[#879087]">Representative summary · {item.topic}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Button size="sm" className='!font-semibold' variant="outline" onClick={() => setSelectedSummary({ ...item, community: item.topic })}>
                      Read summary
                    </Button>
                    <button
                      type="button"
                      aria-label={`${item.isSaved ? 'Unsave' : 'Save'} ${item.title}`}
                      className={`rounded-lg p-2 hover:bg-[#eef2e8] ${item.isSaved ? 'text-[#0f5a3a]' : 'text-[#20231f]'}`}
                      onClick={() => handleSaveResearch(item)}
                    >
                      {item.isSaved ? <FaBookmark size={18} /> : <FaRegBookmark size={18} />}
                    </button>
                  </div>
                </div>
              </Card>
            ))}
            {filteredItems.length === 0 && <Card className="p-8 text-center text-sm text-[#687068]">No summaries match this search.</Card>}
            {apiResearchItems.length > 0 && <div ref={loadMoreRef} className="min-h-8" />}
            {loadingMoreResearch && <div className="mt-5"><InlineLoadingSkeleton rows={2} /></div>}
          </div>
          )}
        </main>

        <aside className="space-y-4">
          <Card className="p-5">
            <h2 className="text-lg font-bold">Understand the evidence</h2>
            <div className="mt-4 space-y-4">
              {[
                ['Review', 'Combines findings from several studies.', FaLayerGroup],
                ['Clinical study', 'Observes or tests a question with participants.', FaFlask],
                ['Patient experience', 'Explores what people report, feel, or need.', FaUsers],
              ].map(([label, text, Icon]) => (
                <div key={label as string} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#eef3e9] text-[#0f5a3a]"><Icon size={16} /></span>
                  <div><p className="text-xs text-[#7b837b] font-bold">{label as string}</p><p className="mt-0.5 text-[10px] font-normal leading-4 text-[#7b837b]">{text as string}</p></div>
                </div>
              ))}
            </div>
          </Card>
          <Card className="border-[#dce6d6] bg-[#eef3e9] p-5">
            <h2 className="text-lg font-bold">Use research with care</h2>
            <p className="mt-3 text-xs leading-5 text-[#687068]">A study can inform a conversation, but it cannot tell you what is right for your body. Discuss medical decisions with a qualified healthcare professional.</p>
          </Card>
          <Button className="w-full" onClick={() => openResearchPost(null)}><FaShieldAlt size={17} /> Share research</Button>
        </aside>
      </div>
      <ResearchSummaryDialog
        summary={selectedSummary}
        open={Boolean(selectedSummary) && !createOpen}
        onClose={() => setSelectedSummary(null)}
        onShare={() => openResearchPost(selectedSummary)}
      />
      <CreatePostDialog
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setSelectedSummary(null);
          setResearchDraft(null);
        }}
        communities={postableCommunities}
        onCreated={handleResearchCreated}
        initialCommunityId={initialCommunityId}
        initialMode="research"
        initialResearch={{
          title: researchDraft?.title || '',
          link: researchDraft?.researchLink || '',
          content: researchDraft
            ? `${researchDraft.summary}\n\nWhat the researchers found: ${researchDraft.found}`
            : '',
        }}
      />
      <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </BrowsePageShell>
  );
});
