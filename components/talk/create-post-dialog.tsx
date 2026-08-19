'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { IconType } from 'react-icons';
import { FaBookOpen, FaFileSignature, FaImage, FaInfoCircle, FaPlay, FaShieldAlt, FaTimes } from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStores } from '@/models';
import { Images } from '@/public';
import { showToast } from './toast-message';
import type { Community } from './types';

function getErrorMessage(error: unknown) {
  if (!error) return 'Unable to create the post. Please try again.';
  if (typeof error === 'string') return error;
  if (Array.isArray(error)) return error.join(', ');
  if (typeof error === 'object') {
    return Object.entries(error as Record<string, unknown>)
      .map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(', ') : String(value)}`)
      .join(' ');
  }
  return String(error);
}

type CreatePostMode = 'text' | 'photo' | 'video' | 'research';

const modeTabs: Array<{ mode: CreatePostMode; label: string; icon: IconType }> = [
  { mode: 'text', label: 'Text', icon: FaFileSignature },
  { mode: 'photo', label: 'Photo', icon: FaImage },
  { mode: 'video', label: 'Video', icon: FaPlay },
  { mode: 'research', label: 'Research', icon: FaBookOpen },
];

export const CreatePostDialog = observer(
  ({
    open,
    onClose,
    communities,
    onCreated,
    initialCommunityId = '',
    lockCommunity = false,
    initialMode = 'text',
    initialResearch,
    onError,
  }: {
    open: boolean;
    onClose: () => void;
    communities: Community[];
    onCreated: () => void;
    initialCommunityId?: string;
    lockCommunity?: boolean;
    initialMode?: CreatePostMode;
    initialResearch?: {
      link?: string;
      title?: string;
      content?: string;
    };
    onError?: (message: string) => void;
  }) => {
    const { communityStore, userStore } = useStores();
    const [mode, setMode] = useState<CreatePostMode>(initialMode);
    const [communityId, setCommunityId] = useState('');
    const [content, setContent] = useState('');
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [researchLink, setResearchLink] = useState('');
    const [researchTitle, setResearchTitle] = useState('');
    const [researchFound, setResearchFound] = useState('');
    const [researchStudied, setResearchStudied] = useState('');
    const [researchLimitations, setResearchLimitations] = useState('');
    const [previewing, setPreviewing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const user = userStore.loggedInUserData?.user;
    const selectableCommunities = useMemo(
      () =>
        communities.filter((community) => {
          if (lockCommunity && community.id === initialCommunityId) return true;
          if (community.is_archived) return false;
          if (!community.posting_paused_until) return true;
          const pausedUntil = new Date(community.posting_paused_until);
          return Number.isNaN(pausedUntil.getTime()) || pausedUntil <= new Date();
        }),
      [communities, initialCommunityId, lockCommunity]
    );
    const selectedCommunity = useMemo(
      () => selectableCommunities.find((community) => community.id === communityId),
      [selectableCommunities, communityId]
    );
    const selectedBlockedCommunity = useMemo(
      () => communities.find((community) => community.id === communityId && community.is_archived),
      [communities, communityId]
    );

    const clearDraft = () => {
      setCommunityId('');
      setMode('text');
      setContent('');
      setPhotoFile(null);
      setVideoFile(null);
      setResearchLink('');
      setResearchTitle('');
      setResearchFound('');
      setResearchStudied('');
      setResearchLimitations('');
      setPreviewing(false);
      setLoading(false);
      setMessage('');
    };

    useEffect(() => {
      if (open) {
        setCommunityId(initialCommunityId);
        setMode(initialMode);
        setPreviewing(false);
        setMessage('');
        setPhotoFile(null);
        setVideoFile(null);
        setContent(initialResearch?.content || '');
        setResearchLink(initialResearch?.link || '');
        setResearchTitle(initialResearch?.title || '');
        setResearchFound('');
        setResearchStudied('');
        setResearchLimitations('');
      }
    }, [initialCommunityId, initialMode, initialResearch?.content, initialResearch?.link, initialResearch?.title, open]);

    useEffect(() => {
      if (!open) {
        clearDraft();
      }
    }, [open]);

    if (!open) return null;

    const resetAndClose = () => {
      clearDraft();
      onClose();
    };

    const postTypeLabel = {
      text: 'Text post',
      photo: 'Photo post',
      video: 'Video post',
      research: 'Research post',
    }[mode];

    const canPreview =
      (
        (mode === 'text' && Boolean(content.trim())) ||
        (mode === 'photo' && Boolean(photoFile)) ||
        (mode === 'video' && Boolean(videoFile)) ||
        (mode === 'research' && Boolean(researchLink.trim() || researchTitle.trim() || content.trim()))
      );
    const canPublish = !selectedBlockedCommunity;
    const previewText =
      mode === 'research'
        ? content.trim() || researchTitle.trim() || researchLink.trim()
        : content.trim();

    const submit = async (event: FormEvent) => {
      event.preventDefault();
      if (!canPreview) {
        setMessage('Please add post details first.');
        return;
      }

      if (selectedBlockedCommunity) {
        const nextMessage = 'This community is archived and does not accept new posts.';
        setMessage(nextMessage);
        onError?.(nextMessage);
        return;
      }

      if (!previewing) {
        setPreviewing(true);
        setMessage('');
        return;
      }

      setLoading(true);
      setMessage('');
      const contentType = {
        text: 'Text',
        photo: 'Photo',
        video: 'Video',
        research: 'Research',
      }[mode];
      const payload: Record<string, string> = {
        content: mode === 'photo'
          ? content.trim() || photoFile?.name || 'Photo post'
          : mode === 'video'
            ? content.trim() || videoFile?.name || 'Video post'
            : mode === 'research'
              ? content.trim() || researchTitle.trim() || researchLink.trim()
              : content.trim(),
        post_type: communityId ? 'Community Post' : 'Individual Post',
        content_type: contentType,
      };
      if (communityId) payload.community = communityId;
      const researchSource = selectedCommunity?.community_name || 'Public';
      if (mode === 'research') {
        payload.research_title = researchTitle.trim();
        payload.research_link = researchLink.trim();
        payload.research_source = researchSource;
      }

      let researchId = '';
      let researchWasDraft = false;
      if (mode === 'research') {
        researchWasDraft = Boolean(
          communityId && (selectedCommunity?.review_research_posts || selectedCommunity?.review_first_post)
        );
        const safeResearchLink = /^https?:\/\//i.test(researchLink.trim()) ? researchLink.trim() : '';
        const researchCreated = await communityStore.postResearch({
          title: researchTitle.trim() || content.trim().slice(0, 120) || 'Shared research',
          content: content.trim() || researchTitle.trim() || researchLink.trim(),
          description: content.trim(),
          summary: content.trim(),
          found: researchFound.trim(),
          studied: researchStudied.trim(),
          limitations: researchLimitations.trim(),
          source: researchSource,
          research_link: safeResearchLink,
          evidence_type: 'Evidence review',
          status: researchWasDraft ? 'Draft' : 'Published',
          ...(communityId ? { community: communityId } : {}),
        });

        if (!researchCreated?.ok) {
          const nextMessage = getErrorMessage(researchCreated?.error);
          setLoading(false);
          setMessage(nextMessage);
          showToast(nextMessage, 'error');
          onError?.(nextMessage);
          return;
        }

        researchId = (researchCreated as any).data?.id || '';
        if (researchId) payload.research = researchId;
      }

      const created = await communityStore.postInCommunityContent(payload);

      if (created?.ok && mode === 'photo' && photoFile && communityStore.postInCommunityData?.id) {
        const formData = new FormData();
        formData.append('community_post', communityStore.postInCommunityData.id);
        formData.append('image', photoFile);
        formData.append('media_type', 'Image');
        const mediaCreated = await communityStore.createPostInCommunityMedia(formData);
        if (!mediaCreated?.ok) {
          const nextMessage = getErrorMessage(mediaCreated?.error);
          setLoading(false);
          setMessage(nextMessage);
          showToast(nextMessage, 'error');
          onError?.(nextMessage);
          return;
        }
      }

      if (created?.ok && mode === 'video' && videoFile && communityStore.postInCommunityData?.id) {
        const formData = new FormData();
        formData.append('community_post', communityStore.postInCommunityData.id);
        formData.append('media', videoFile);
        formData.append('media_type', 'Video');
        const mediaCreated = await communityStore.createPostInCommunityMedia(formData);
        if (!mediaCreated?.ok) {
          const nextMessage = getErrorMessage(mediaCreated?.error);
          setLoading(false);
          setMessage(nextMessage);
          showToast(nextMessage, 'error');
          onError?.(nextMessage);
          return;
        }
      }

      setLoading(false);

      if (created?.ok) {
        onCreated();
        resetAndClose();
      } else {
        const nextMessage = getErrorMessage(created?.error);
        setMessage(nextMessage);
        showToast(nextMessage, 'error');
        onError?.(nextMessage);
      }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-2 sm:p-4">
        <form
          onSubmit={submit}
          className="max-h-[96vh] w-full max-w-[510px] overflow-y-auto rounded-[16px] border border-[#9aac99] bg-white shadow-2xl"
        >
          <div className="flex min-h-[78px] items-center justify-between border-b border-[#e7e9e3] px-5 sm:px-6">
            <p className="text-[22px] font-bold text-[#20231f]">
              {previewing ? 'Preview your post' : 'Create a post'}
            </p>
            <button
              type="button"
              className="cursor-pointer rounded-full p-2 text-[#20231f] hover:bg-[#eef2e8]"
              onClick={resetAndClose}
              aria-label="Close"
            >
              <FaTimes size={18} />
            </button>
          </div>

          <div className="px-5 py-5 sm:px-6">
            {previewing ? (
              <div className="space-y-3">
                <article className="overflow-hidden rounded-[14px] border border-[#d9ddd2] bg-white">
                  <div className="flex items-center gap-3 px-5 py-4">
                    <img
                      src={user?.avatar || Images.default_profile_avatar}
                      alt={user?.full_name || 'Your profile'}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#20231f]">{user?.full_name || 'You'}</p>
                    <p className="truncate text-xs text-[#687068]">{selectedCommunity?.community_name || 'Public post'}</p>
                    </div>
                  </div>
                  <div className="border-t border-[#eef0ea] px-5 py-5">
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#d66d34]">{postTypeLabel}</p>
                    {previewText && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#59625b]">{previewText}</p>
                    )}
                    {mode === 'photo' && photoFile && (
                      <p className="mt-3 truncate text-xs text-[#687068]">{photoFile.name}</p>
                    )}
                    {mode === 'video' && videoFile && (
                      <p className="mt-3 truncate text-xs text-[#687068]">{videoFile.name}</p>
                    )}
                    {mode === 'research' && researchLink.trim() && (
                      <p className="mt-3 truncate text-xs font-semibold text-[#0f5a3a]">{researchLink.trim()}</p>
                    )}
                  </div>
                </article>
                <div className="flex gap-1.5 rounded-[8px] bg-[#eef2e8] px-3 py-3 text-xs leading-5 text-[#59625b]">
                  <FaInfoCircle size={15} className="mt-0.5 shrink-0 text-[#687068]" color="currentColor" />
                  <span>Check your wording and community before continuing. Nothing is uploaded yet.</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {modeTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = mode === tab.mode;
                    return (
                      <button
                        key={tab.mode}
                        type="button"
                        className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[9px] border-2 px-3 text-md !font-semibold transition ${
                          active
                            ? 'border-[#0f6d49] bg-[#eef6ee] text-[#0f6d49]'
                            : 'border-[#dfe3dc] bg-white text-[#687068] hover:bg-[#f4f6f0]'
                        }`}
                        onClick={() => {
                          setMode(tab.mode);
                          setMessage('');
                        }}
                      >
                        <Icon
                          size={18}
                          className="h-[18px] w-[18px] shrink-0"
                        />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <label className="block text-xs font-bold text-[#20231f]">
                  <span className="mb-2 block">Post to a community</span>
                  <Select
                    value={communityId}
                    onChange={(event) => {
                      setCommunityId(event.target.value);
                      setMessage('');
                    }}
                    disabled={lockCommunity}
                    className="!font-normal"
                  >
                    {!lockCommunity && <option value="">Public post</option>}
                    {selectableCommunities.map((community) => (
                      <option key={community.id || community.community_name} value={community.id || ''}>
                        {community.community_name}
                      </option>
                    ))}
                  </Select>
                </label>

                {mode === 'text' && (
                  <label className="block text-xs font-bold text-[#20231f]">
                    <span className="mb-2 block">Your post</span>
                    <Textarea
                      value={content}
                      onChange={(event) => {
                        setContent(event.target.value);
                        setMessage('');
                      }}
                      placeholder="Share what happened, what helped, or what you are wondering..."
                      className="min-h-[110px] !font-normal rounded-[9px] text-[15px]"
                    />
                  </label>
                )}

                {mode === 'photo' && (
                  <>
                    <div className="rounded-[9px] bg-[#f4f6f0] p-4">
                      <label className="flex min-h-[104px] cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-[#b8c6b8] bg-white px-3 text-center text-sm">
                        <span className="mb-2 flex items-center gap-1 font-bold text-[#0f6d49]">
                          <FaImage size={16} color="currentColor" />
                          Choose a photo
                        </span>
                        <Input
                          type="file"
                          accept="image/*"
                          className="h-auto w-auto border-none p-0 shadow-none"
                          onChange={(event) => {
                            setPhotoFile(event.target.files?.[0] || null);
                            setMessage('');
                          }}
                        />
                        <span className="mt-2 text-xs text-[#687068]">JPG, PNG, or GIF - stays on your device in this preview</span>
                      </label>
                    </div>
                    <label className="block text-xs font-bold text-[#20231f]">
                      <span className="mb-2 block">Add context</span>
                      <Textarea
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        placeholder="Tell people what this means to you..."
                        className="min-h-[110px] !font-normal rounded-[9px] text-[15px]"
                      />
                    </label>
                  </>
                )}

                {mode === 'video' && (
                  <>
                    <div className="rounded-[9px] bg-[#f4f6f0] p-4">
                      <label className="flex min-h-[104px] cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-[#b8c6b8] bg-white px-3 text-center text-sm">
                        <span className="mb-2 flex items-center gap-1 font-bold text-[#0f6d49]">
                          <FaPlay size={16} />
                          Choose a video
                        </span>
                        <Input
                          type="file"
                          accept="video/mp4,video/quicktime,video/webm"
                          className="h-auto w-auto border-none p-0 shadow-none"
                          onChange={(event) => {
                            setVideoFile(event.target.files?.[0] || null);
                            setMessage('');
                          }}
                        />
                        <span className="mt-2 text-xs text-[#687068]">MP4, MOV, or WebM - stays on your device in this preview</span>
                      </label>
                    </div>
                    <label className="block text-xs font-bold text-[#20231f]">
                      <span className="mb-2 block">Add context</span>
                      <Textarea
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        placeholder="Tell people what this means to you..."
                        className="min-h-[110px] !font-normal rounded-[9px] text-[15px]"
                      />
                    </label>
                  </>
                )}

                {mode === 'research' && (
                  <>
                    <div className="space-y-4 rounded-[9px] bg-[#f4f6f0] p-4">
                      <label className="block text-xs font-bold text-[#20231f]">
                        <span className="mb-2 block">Research link or DOI</span>
                        <Input
                          value={researchLink}
                          onChange={(event) => {
                            setResearchLink(event.target.value);
                            setMessage('');
                          }}
                          placeholder="https://doi.org/..."
                          className="rounded-[9px] !font-normal text-[15px]"
                        />
                      </label>
                      <label className="block text-xs font-bold text-[#20231f]">
                        <span className="mb-2 block">Paper title</span>
                        <Input
                          value={researchTitle}
                          onChange={(event) => {
                            setResearchTitle(event.target.value);
                            setMessage('');
                          }}
                          placeholder="Add the study title"
                          className="rounded-[9px] !font-normal text-[15px]"
                        />
                      </label>
                      <label className="block text-xs font-bold text-[#20231f]">
                        <span className="mb-2 block">What the researchers found</span>
                        <Textarea
                          value={researchFound}
                          onChange={(event) => {
                            setResearchFound(event.target.value);
                            setMessage('');
                          }}
                          placeholder="Describe the main findings without overstating them"
                          className="min-h-[110px] rounded-[9px] !font-normal text-[15px]"
                        />
                      </label>
                      <label className="block text-xs font-bold text-[#20231f]">
                        <span className="mb-2 block">Who was studied</span>
                        <Textarea
                          value={researchStudied}
                          onChange={(event) => {
                            setResearchStudied(event.target.value);
                            setMessage('');
                          }}
                          placeholder="Participant group, size, place, and relevant context"
                          className="min-h-[110px] rounded-[9px] !font-normal text-[15px]"
                        />
                      </label>
                      <label className="block text-xs font-bold text-[#20231f]">
                        <span className="mb-2 block">Limitations to keep in mind</span>
                        <Textarea
                          value={researchLimitations}
                          onChange={(event) => {
                            setResearchLimitations(event.target.value);
                            setMessage('');
                          }}
                          placeholder="What can this study not tell us?"
                          className="min-h-[110px] rounded-[9px] !font-normal text-[15px]"
                        />
                      </label>
                      <div className="flex gap-2 rounded-[8px] bg-[#eef2e8] px-3 py-3 text-xs leading-5 text-[#59625b]">
                        <FaInfoCircle size={15} className="mt-0.5 shrink-0 text-[#687068]" color="currentColor" />
                        <span>Each field maps directly to the Read Summary view. The selected community supplies the source and community context.</span>
                      </div>
                    </div>
                    <label className="block text-xs font-bold text-[#20231f]">
                      <span className="mb-2 block">Plain-language summary</span>
                      <Textarea
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        placeholder="What did the paper ask, find, and leave unanswered?"
                        className="min-h-[110px] !font-normal rounded-[9px] text-[15px]"
                      />
                    </label>
                  </>
                )}

                <div className="flex gap-2 rounded-[8px] bg-[#eef2e8] px-3 py-3 text-xs leading-5 text-[#59625b]">
                  <FaShieldAlt size={15} className="mt-0.5 shrink-0 text-[#687068]" color="currentColor" />
                  <span>Please avoid private information. Share your experience, not medical instructions for someone else.</span>
                </div>
              </div>
            )}

            {message && <p className="mt-3 text-sm text-red-600">{message}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={previewing ? () => setPreviewing(false) : resetAndClose} disabled={loading}>
                {previewing ? 'Edit post' : 'Cancel'}
              </Button>
              <Button
                type="submit"
                disabled={loading || !canPreview || (previewing && !canPublish)}
                className={!canPreview ? 'bg-[#c8cec8] text-[#59625b] hover:bg-[#c8cec8]' : ''}
              >
                {loading ? 'Publishing...' : previewing ? 'Publish post' : 'Preview post'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    );
  }
);
