'use client';

import { useState, type ReactNode } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Input } from '@/components/ui/input';

type BrowsePageShellProps = {
  title: ReactNode;
  description: string;
  searchPlaceholder: string;
  topics?: string[];
  topicGroups?: {
    id: string;
    topics: string[];
    activeTopic?: string;
    onTopicChange?: (topic: string) => void;
    ariaLabel?: string;
  }[];
  children: ReactNode;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  activeTopic?: string;
  onTopicChange?: (topic: string) => void;
  headerAction?: ReactNode;
};

/** Shared layout for the research and community discovery screens. */
export function BrowsePageShell({
  title,
  description,
  searchPlaceholder,
  topics = [],
  topicGroups,
  children,
  searchValue,
  onSearchChange,
  activeTopic,
  onTopicChange,
  headerAction,
}: BrowsePageShellProps) {
  const controlledSearch = searchValue !== undefined;
  const [localSearch, setLocalSearch] = useState('');
  const [localTopic, setLocalTopic] = useState(topics[0] || '');
  const [localGroupTopics, setLocalGroupTopics] = useState<Record<string, string>>({});
  const value = controlledSearch ? searchValue : localSearch;
  const selectedTopic = activeTopic ?? localTopic;

  const updateSearch = (nextValue: string) => {
    if (onSearchChange) onSearchChange(nextValue);
    if (!controlledSearch) setLocalSearch(nextValue);
  };

  const updateTopic = (topic: string) => {
    if (onTopicChange) onTopicChange(topic);
    if (activeTopic === undefined) setLocalTopic(topic);
  };

  const updateGroupTopic = (
    group: NonNullable<BrowsePageShellProps['topicGroups']>[number],
    topic: string
  ) => {
    if (group.onTopicChange) group.onTopicChange(topic);
    if (group.activeTopic === undefined) {
      setLocalGroupTopics((current) => ({ ...current, [group.id]: topic }));
    }
  };

  const renderTopicButton = (topic: string, selected: boolean, onClick: () => void) => (
    <button
      key={topic}
      type="button"
      onClick={onClick}
      className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-[13px] !font-semibold transition ${
        selected
          ? 'border-[#0f5a3a] bg-[#0f5a3a] text-white shadow-[0_4px_10px_rgba(15,90,58,0.12)]'
          : 'border-[#dfe3dc] bg-white text-[#59625b] hover:border-[#9ab0a0]'
      }`}
    >
      {topic}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1360px] overflow-hidden px-4 pb-12 pt-5 sm:px-6 lg:px-6 lg:pt-7">
      <section className="rounded-[20px] border border-[#dfe5d9] bg-gradient-to-r from-[#eef4eb] to-[#f8f0e9] px-6 py-7 shadow-[0_10px_30px_rgba(36,53,39,0.04)] sm:px-8 sm:py-8 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-9 lg:py-8">
        <div className="min-w-0 max-w-[650px]">
          <h1 className="text-[34px] font-bold leading-[1.08] tracking-[-0.04em] text-[#0f5a3a] sm:text-[52px]">
            {title}
          </h1>
          <p className="mt-3 max-w-[650px] text-[15px] leading-6 text-[#59625b]">{description}</p>
          {headerAction && <div className="mt-5">{headerAction}</div>}
        </div>
        <label className="mt-6 flex h-[52px] w-full shrink-0 items-center gap-3 rounded-[14px] border border-[#e0e3dd] bg-white px-4 text-[#91a097] shadow-[0_8px_18px_rgba(36,53,39,0.08)] lg:mt-0 lg:max-w-[440px]">
          <FaSearch size={19} className="shrink-0" />
          <Input
            value={value}
            onChange={(event) => updateSearch(event.target.value)}
            className="h-10 border-0 bg-transparent px-0 text-sm shadow-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </label>
      </section>

      {topicGroups ? (
        <div className="-mx-4 mt-4 flex flex-col gap-2 px-4 sm:mx-0 sm:px-0 lg:flex-row lg:gap-3">
          {topicGroups.map((group) => {
            const groupSelectedTopic = group.activeTopic ?? localGroupTopics[group.id] ?? group.topics[0] ?? '';
            return (
              <div
                key={group.id}
                className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-1"
                aria-label={group.ariaLabel}
              >
                {group.topics.map((topic) =>
                  renderTopicButton(topic, topic === groupSelectedTopic, () => updateGroupTopic(group, topic))
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {topics.map((topic) => renderTopicButton(topic, topic === selectedTopic, () => updateTopic(topic)))}
        </div>
      )}

      <div className="mt-6">{children}</div>
    </div>
  );
}
