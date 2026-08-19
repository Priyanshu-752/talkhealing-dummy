import { Images } from '@/public';
import { sampleCommunities, samplePosts } from '@/components/talk/sample-data';
import type { Community, Post, ResearchDetail } from '@/components/talk/types';
import { REQUEST_METHOD } from './endpoint.types';

const DATA_KEY = 'talkhealing.demo.data.v1';
const DEMO_USER_ID = 'demo-user';

type DemoUser = {
  id: string; email: string; full_name: string; avatar: string; phone: string | null;
  is_terms_agreed: boolean; is_phone_verified: boolean; is_email_verified: boolean;
  date_of_birth: string | null; status: string; last_login: string; gender: 'Male' | 'Female' | null;
};
type DemoDb = {
  user: DemoUser; communities: Community[]; posts: Post[]; research: ResearchDetail[];
  comments: Array<{ id: string; content: string; community_post: string; user: { id: string; full_name: string; avatar: string }; created_on: string }>;
  members: Array<Record<string, any>>; moderationReports: Array<Record<string, any>>; activities: Array<Record<string, any>>;
  savedItems: Array<Record<string, any>>; notifications: Array<Record<string, any>>; searchHistory: Array<{ id: string; query: string }>;
};

const now = () => new Date().toISOString();
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
function normalizePostMedia(post: Post) {
  return (post.media || []).map((media, index) => ({
    id: `${post.id || 'local-post'}-media-${index}`,
    image: media.image || null,
    media: media.media || null,
    media_type: media.media_type || 'Image',
    community_post: post.id || 'local-post',
  }));
}

function createSeedDb(): DemoDb {
  const user: DemoUser = {
    id: DEMO_USER_ID, email: 'demo@talkhealing.local', full_name: 'TalkHealing Demo', avatar: Images.default_profile_avatar,
    phone: null, is_terms_agreed: true, is_phone_verified: true, is_email_verified: true, date_of_birth: null,
    status: 'Active', last_login: now(), gender: null,
  };
  const communities = sampleCommunities.map((community, index) => ({
    ...clone(community), member: [], author: DEMO_USER_ID,
    description: community.description || 'A patient-led space to share experiences, ask questions, and find support from people who understand.',
    guidelines: 'Be kind, protect personal information, and share only what feels comfortable.',
    member_count: [18600, 24100, 22700, 16300, 14200, 19400, 11800, 20500][index] || 8400,
    post_count: 31 + index * 11, active_member_count: 80 + index * 17, new_conversation_count: 3 + index,
    latest_activity_on: new Date(Date.now() - index * 1000 * 60 * 42).toISOString(),
    latest_post_preview: 'A new community conversation is ready to explore.', is_member: index < 2,
    membership_status: index < 2 ? 'Approved' : null, current_user_role: index === 0 ? 'Owner' : index === 1 ? 'Member' : null,
    membership_id: index < 2 ? `membership-${index + 1}` : null,
  }));
  const posts = samplePosts.map((post) => ({
    ...clone(post), community: typeof post.community === 'object' ? post.community : communities[0],
    creator: typeof post.creator === 'object' ? { ...post.creator, id: post.creator?.id || `creator-${post.id}` } : { id: `creator-${post.id}`, full_name: String(post.creator || 'TalkHealing member'), avatar: Images.default_profile_avatar }, media: post.media || [],
    post_type: post.post_type || 'Individual Post', content_type: post.content_type || 'Text',
    is_saved: post.id === 'sample-post-2', saved_item_id: post.id === 'sample-post-2' ? 'saved-post-2' : null,
  }));
  const research: ResearchDetail[] = [
    {
      id: 'research-heart-rehab', title: 'How people experience support during cardiac rehabilitation',
      content: 'A plain-language look at common barriers, the value of peer encouragement, and why support needs differ from person to person.',
      description: 'Peer connection, practical guidance, and flexible support appeared repeatedly in participant accounts.',
      summary: 'People often valued encouragement that respected their pace and circumstances.',
      found: 'Peer connection, practical guidance, and flexible support appeared repeatedly in participant accounts.',
      studied: 'Adults taking part in cardiac rehabilitation across several qualitative studies.',
      limitations: 'Experiences varied widely, and qualitative findings cannot predict what will help every person.',
      source: 'TalkHealing demo research library', research_link: 'https://example.com/talkhealing-research', evidence_type: 'Evidence review', status: 'Published',
    },
    {
      id: 'research-small-routines', title: 'Small routines that support everyday diabetes care',
      content: 'A representative review of how predictable routines can make self-management feel more sustainable.',
      description: 'Planning one repeatable meal or check-in was easier for many people than changing everything at once.',
      summary: 'Small, repeatable routines may be easier to keep than ambitious overhauls.',
      found: 'Participants described practical routines as useful anchors during busy or stressful weeks.',
      studied: 'Adults managing diabetes in community settings.', limitations: 'This demo summary is illustrative and is not medical advice.',
      source: 'TalkHealing demo research library', research_link: 'https://example.com/talkhealing-research-2', evidence_type: 'Patient experience', status: 'Published',
    },
  ];
  return {
    user, communities, posts, research,
    comments: [{ id: 'comment-1', content: 'Thank you for sharing this. The small steps really resonate.', community_post: 'sample-post-1', user: { id: 'commenter-1', full_name: 'Maya R.', avatar: Images.default_profile_avatar }, created_on: now() }],
    members: [
      { id: 'membership-owner', community: 'sample-heart-health', member: DEMO_USER_ID, role: 'Owner', member_approval_type: 'Approved', created_on: new Date(Date.now() - 1000 * 60 * 60 * 24 * 180).toISOString(), member_detail: { id: DEMO_USER_ID, full_name: 'TalkHealing Demo', email: 'demo@talkhealing.local', avatar: Images.default_profile_avatar } },
      { id: 'membership-moderator', community: 'sample-heart-health', member: 'member-maya', role: 'Moderator', member_approval_type: 'Approved', created_on: new Date(Date.now() - 1000 * 60 * 60 * 24 * 96).toISOString(), member_detail: { id: 'member-maya', full_name: 'Maya Rodriguez', email: 'maya@example.local', avatar: Images.default_profile_avatar } },
      { id: 'membership-member-1', community: 'sample-heart-health', member: 'member-james', role: 'Member', member_approval_type: 'Approved', created_on: new Date(Date.now() - 1000 * 60 * 60 * 24 * 44).toISOString(), member_detail: { id: 'member-james', full_name: 'James Oliver', email: 'james@example.local', avatar: Images.default_profile_avatar } },
      { id: 'membership-member-2', community: 'sample-heart-health', member: 'member-priya', role: 'Member', member_approval_type: 'Approved', created_on: new Date(Date.now() - 1000 * 60 * 60 * 24 * 21).toISOString(), member_detail: { id: 'member-priya', full_name: 'Priya Shah', email: 'priya@example.local', avatar: Images.default_profile_avatar } },
      { id: 'membership-restricted', community: 'sample-heart-health', member: 'member-alex', role: 'Restricted', member_approval_type: 'Approved', created_on: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(), member_detail: { id: 'member-alex', full_name: 'Alex Morgan', email: 'alex@example.local', avatar: Images.default_profile_avatar } },
    ],
    moderationReports: [
      { id: 'report-1', community: 'sample-heart-health', target_type: 'CommunityPost', target_id: 'sample-post-3', type: 'Reported', source: 'Reported', status: 'Pending', reason: 'Needs a little more context', detail: 'A member asked moderators to review the wording.', quote: 'I am trying to explain anxiety to my family without making it sound dramatic.', action_label: 'Keep post', person: { full_name: 'Carlos M.' }, reported_by: { full_name: 'Maya Rodriguez' } },
      { id: 'report-2', community: 'sample-heart-health', target_type: 'CommunityPost', target_id: 'sample-post-1', type: 'Auto-flagged', source: 'Auto-flagged', status: 'Pending', reason: 'Personal health detail', detail: 'Review whether the post contains identifying information.', quote: 'After surgery, I started with five-minute walks and slowly built from there.', action_label: 'Review post', person: { full_name: 'James O.' }, reported_by: { full_name: 'Safety system' } },
      { id: 'report-3', community: 'sample-heart-health', target_type: 'Research', target_id: 'research-heart-rehab', type: 'Approval', source: 'Approval', status: 'Pending', reason: 'Research post awaiting approval', detail: 'This research summary is ready for a moderator check.', quote: 'People often valued encouragement that respected their pace and circumstances.', action_label: 'Approve research', person: { full_name: 'TalkHealing Demo' }, reported_by: { full_name: 'TalkHealing Demo' } },
      { id: 'report-4', community: 'sample-heart-health', target_type: 'CommunityPost', target_id: 'sample-post-2', type: 'Reported', source: 'Reported', status: 'Kept', reason: 'Reviewed by moderators', detail: 'No action needed after review.', quote: 'Meal planning felt impossible at first, so I made one repeatable breakfast.', action_label: 'Kept', person: { full_name: 'Priya S.' }, reported_by: { full_name: 'Maya Rodriguez' } },
    ],
    activities: [
      { id: 'activity-1', community: 'sample-heart-health', actor: { id: 'member-maya', full_name: 'Maya Rodriguez', avatar: Images.default_profile_avatar }, action: 'kept_post', label: 'Maya kept a community post after review.', target_type: 'CommunityPost', target_id: 'sample-post-2', metadata: {}, created_on: new Date(Date.now() - 1000 * 60 * 48).toISOString() },
      { id: 'activity-2', community: 'sample-heart-health', actor: { id: DEMO_USER_ID, full_name: 'TalkHealing Demo', avatar: Images.default_profile_avatar }, action: 'updated_guidelines', label: 'Community guidelines were updated.', target_type: 'Community', target_id: 'sample-heart-health', metadata: {}, created_on: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
      { id: 'activity-3', community: 'sample-heart-health', actor: { id: 'member-maya', full_name: 'Maya Rodriguez', avatar: Images.default_profile_avatar }, action: 'approved_member', label: 'Maya approved a new member request.', target_type: 'Membership', target_id: 'membership-member-2', metadata: {}, created_on: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString() },
    ],
    savedItems: [
      { id: 'saved-post-2', user: DEMO_USER_ID, target_type: 'CommunityPost', target_id: 'sample-post-2', title: 'Meal planning felt impossible at first', meta: 'Diabetes Support', category: 'Posts', href: '/?post=sample-post-2', saved_on: now() },
      { id: 'saved-research-1', user: DEMO_USER_ID, target_type: 'Research', target_id: 'research-heart-rehab', title: 'How people experience support during cardiac rehabilitation', meta: 'Evidence review', category: 'Research', href: '/latest-research?research=research-heart-rehab', saved_on: now() },
    ],
    notifications: [
      { id: 'notification-1', title: 'Welcome to TalkHealing', message: 'Your local demo library is ready. Explore a community when you are ready.', target_user: DEMO_USER_ID, is_read: false, notification_type: 'System', actions: null, content_type: 0, object_id: 'demo', category: 'Community', action: 'View', href: '/community', created_on: now(), edited_on: now() },
      { id: 'notification-2', title: 'A new conversation is waiting', message: 'Read a story from the Diabetes Support community.', target_user: DEMO_USER_ID, is_read: true, notification_type: 'Community', actions: null, content_type: 0, object_id: 'sample-post-2', category: 'Posts', action: 'View', href: '/?post=sample-post-2', created_on: now(), edited_on: now() },
    ], searchHistory: [],
  };
}

function readDb() {
  if (typeof window === 'undefined') return createSeedDb();
  try {
    const stored = window.localStorage.getItem(DATA_KEY);
    if (stored) {
      const saved = JSON.parse(stored) as Partial<DemoDb>;
      const seed = createSeedDb();
      const migrated = {
        ...seed,
        ...saved,
        user: { ...seed.user, ...(saved.user || {}) },
        posts: (saved.posts || seed.posts).map((post) => ({ ...post, media: normalizePostMedia(post) })),
        members: saved.members ?? seed.members,
        moderationReports: saved.moderationReports ?? seed.moderationReports,
        activities: saved.activities ?? seed.activities,
      } as DemoDb;
      writeDb(migrated);
      return migrated;
    }
  } catch { /* Use a fresh seed below. */ }
  const seeded = createSeedDb();
  writeDb(seeded);
  return seeded;
}
function writeDb(db: DemoDb) { if (typeof window !== 'undefined') window.localStorage.setItem(DATA_KEY, JSON.stringify(db)); }
function requestData(payload: Object | FormData | String) {
  if (typeof FormData !== 'undefined' && payload instanceof FormData) {
    const data: Record<string, any> = {};
    payload.forEach((value, key) => { data[key] = value; });
    return data;
  }
  return (typeof payload === 'object' && payload ? payload : {}) as Record<string, any>;
}
function paginate<T>(items: T[], params: Record<string, any>) {
  const page = Math.max(1, Number(params.page || 1));
  const pageSize = Math.max(1, Number(params.page_size || items.length || 10));
  const start = (page - 1) * pageSize;
  return { count: items.length, next: start + pageSize < items.length ? `local://page/${page + 1}` : null, previous: page > 1 ? `local://page/${page - 1}` : null, results: items.slice(start, start + pageSize) };
}
function ok(data: any, status = 200) { return { ok: status >= 200 && status < 300, status, data }; }
function communityForSchema(community: Community) {
  return { member: [], ...clone(community), community_img: community.community_img || Images.communityCardImage };
}
function postForSchema(post: Post, db: DemoDb, detail = false) {
  const community = typeof post.community === 'object' ? post.community : db.communities.find((item) => item.id === post.community);
  const creator = typeof post.creator === 'object' ? post.creator : db.user;
  return {
    ...clone(post),
    community: detail ? { id: community?.id || 'community', community_name: community?.community_name || 'Community', community_img: community?.community_img || Images.communityCardImage, commmunity_type: community?.commmunity_type || 'Public' } : community?.id || 'sample-heart-health',
    creator: { id: creator?.id || 'creator', full_name: creator?.full_name || 'TalkHealing member', avatar: creator?.avatar || Images.default_profile_avatar },
    media: normalizePostMedia(post), comment_count: post.comment_count || 0, like_count: post.like_count || 0, dislike_count: post.dislike_count || 0,
    user_reaction: post.user_reaction || null, reaction_status: post.reaction_status || 'None', is_saved: Boolean(post.is_saved), saved_item_id: post.saved_item_id || null,
  };
}
function currentUser(db: DemoDb) { return { user: clone(db.user), access: 'local-demo-access', refresh: 'local-demo-refresh' }; }
function pathWithIds(url: string, ids: Record<string, any>) {
  const path = Object.entries(ids).reduce((result, [key, value]) => result.replace(`{${key}}`, String(value)), url).replace(/\/+$/, '');
  return path.startsWith('/') ? path : `/${path}`;
}

export async function runLocalDemoRequest(url: string, method: REQUEST_METHOD, payload: Object | FormData | String = {}, ids: Record<string, any> = {}) {
  const db = readDb();
  const data = requestData(payload);
  const path = pathWithIds(url, ids);

  if (path === '/auth/login' || path === '/auth/registration') {
    db.user.email = String(data.email || db.user.email).trim().toLowerCase();
    db.user.full_name = String(data.full_name || db.user.full_name || db.user.email.split('@')[0] || 'TalkHealing Demo');
    db.user.last_login = now(); writeDb(db);
    return ok(currentUser(db), path === '/auth/registration' ? 201 : 200);
  }
  if (path === '/auth/user') {
    if (method === REQUEST_METHOD.PATCH) { db.user = { ...db.user, ...data }; writeDb(db); }
    if (method === REQUEST_METHOD.DELETE) return ok(null, 204);
    return ok(clone(db.user));
  }
  if (path === '/auth/logout') return ok(null, 204);
  if (path.includes('/auth/') || path.includes('/base_user/') || path.includes('/social-auth/')) return ok({ ...currentUser(db), message: 'Saved locally for this demo.' });

  if (path === '/home') {
    if (Object.keys(data).length === 0) return ok({ count: db.communities.length, next: null, previous: null, results: db.communities.map((item) => ({ id: item.id, community_name: item.community_name, community_type: item.commmunity_type || 'Public' })) });
    const query = String(data.search || '').toLowerCase();
    return ok(paginate(db.posts.filter((post) => !query || String(post.content).toLowerCase().includes(query)).map((post) => {
      const item: any = postForSchema(post, db, true);
      return { ...item, media: (item.media || []).map(({ image, media }: any) => ({ image, media })), community: { id: item.community.id, community_name: item.community.community_name, community_type: item.community.commmunity_type || 'Public' } };
    }), data));
  }
  if (path === '/community' && method === REQUEST_METHOD.GET) {
    const query = String(data.search || '').toLowerCase();
    return ok(paginate(db.communities.filter((item) => !query || `${item.community_name} ${item.description}`.toLowerCase().includes(query)).map(communityForSchema), data));
  }
  if (path === '/community/my-communities' && method === REQUEST_METHOD.GET) return ok(paginate(db.communities.filter((item) => item.is_member), data));
  if (path === '/community' && method === REQUEST_METHOD.POST) {
    const community = communityForSchema({ id: `community-${Date.now()}`, community_name: String(data.community_name || 'My new community'), community_img: Images.communityCardImage, commmunity_type: data.commmunity_type || 'Public', is_member: true, membership_status: 'Approved', member: [] } as any);
    db.communities.unshift(community); writeDb(db); return ok(community, 201);
  }
  if (path.startsWith('/community/') && !path.startsWith('/community/post') && !path.startsWith('/community/saved-item') && !path.startsWith('/community/search') && !path.match(/\/(members|join-requests|moderation|activity|admin-summary|posting-controls|archive|ownership)$/) && method === REQUEST_METHOD.GET) {
    const community = db.communities.find((item) => item.id === path.split('/').pop() || item.community_name === path.split('/').pop());
    return community ? ok({ ...communityForSchema(community), moderators: community.moderators || [] }) : ok({ detail: 'Not found' }, 404);
  }
  if (path.startsWith('/community/moderation/') && method === REQUEST_METHOD.PATCH) {
    const report = db.moderationReports.find((item) => item.id === path.split('/').pop());
    if (!report) return ok({ detail: 'Not found' }, 404);
    if (data.status) report.status = data.status;
    writeDb(db); return ok(report);
  }
  if (path.startsWith('/community/member/') && path.endsWith('/role') && method === REQUEST_METHOD.PATCH) {
    const member = db.members.find((item) => item.id === path.split('/')[3]);
    if (!member) return ok({ detail: 'Not found' }, 404);
    member.role = data.role || member.role; writeDb(db); return ok(member);
  }
  if (path.startsWith('/community/member/') && path.endsWith('/approval') && method === REQUEST_METHOD.PATCH) {
    const member = db.members.find((item) => item.id === path.split('/')[3]);
    if (!member) return ok({ detail: 'Not found' }, 404);
    member.member_approval_type = data.member_approval_type || member.member_approval_type; writeDb(db); return ok(member);
  }
  if (path.startsWith('/community/') && !path.startsWith('/community/post') && !path.startsWith('/community/moderation/') && !path.startsWith('/community/member/') && method === REQUEST_METHOD.PATCH) {
    const community = db.communities.find((item) => item.id === path.split('/')[2]);
    if (!community) return ok({ detail: 'Not found' }, 404);
    Object.assign(community, data);
    if (path.endsWith('/archive')) community.is_archived = Boolean(data.is_archived);
    if (path.endsWith('/posting-controls')) community.posting_controls = data;
    writeDb(db); return ok({ ...communityForSchema(community), moderators: community.moderators || [] });
  }
  if (path.match(/^\/community\/[^/]+\/(members|join-requests|moderation|activity)$/)) {
    const communityId = path.split('/')[2];
    if (path.endsWith('/members')) {
      const query = String(data.search || '').toLowerCase();
      const role = String(data.role || '');
      const members = db.members.filter((item) => item.community === communityId && (!role || item.role === role) && (!query || `${item.member_detail?.full_name} ${item.member_detail?.email}`.toLowerCase().includes(query)));
      return ok(paginate(members, data));
    }
    if (path.endsWith('/moderation')) {
      const reports = db.moderationReports.filter((item) => item.community === communityId && (!data.status || item.status === data.status) && (!data.type || item.type === data.type));
      return ok(paginate(reports, data));
    }
    if (path.endsWith('/activity')) return ok(paginate(db.activities.filter((item) => item.community === communityId), data));
    return ok(paginate([], data));
  }
  if (path.match(/^\/community\/[^/]+\/admin-summary$/)) {
    const pending = db.moderationReports.filter((item) => item.status === 'Pending');
    return ok({ pending_reviews_count: pending.length, reported_items_count: db.moderationReports.filter((item) => item.type === 'Reported' && item.status === 'Pending').length, pending_member_requests_count: 2, typical_response_time: 'within 1 day', needs_attention: [{ id: 'attention-1', title: 'Review new safety reports', detail: `${pending.length} moderation items are waiting for a decision.`, action: 'Review reports', target_section: 'moderation' }, { id: 'attention-2', title: 'Check member requests', detail: 'Two people are waiting to join this community.', action: 'Manage members', target_section: 'members' }], recent_activity: db.activities.filter((item) => item.community === path.split('/')[2]).slice(0, 4) });
  }
  if ((path === '/community/post' || path === '/community/post') && method === REQUEST_METHOD.GET) {
    const query = String(data.search || '').toLowerCase(); const communityId = data.community;
    const items = db.posts.filter((post) => { const postCommunity = typeof post.community === 'object' ? post.community.id : post.community; return (!communityId || postCommunity === communityId) && (!query || String(post.content || '').toLowerCase().includes(query)); });
    return ok(paginate(items.map((post) => postForSchema(post, db, true)), data));
  }
  if (path === '/community/post' && method === REQUEST_METHOD.POST) {
    const id = `local-post-${Date.now()}`; const community = db.communities.find((item) => item.id === data.community) || db.communities[0];
    const post: Post = { id, created_on: now(), content: String(data.content || ''), post_type: data.post_type || 'Individual Post', content_type: data.content_type || 'Text', community, creator: db.user, comment_count: 0, like_count: 0, dislike_count: 0, reaction_status: 'None', media: [] };
    db.posts.unshift(post); writeDb(db); return ok(postForSchema(post, db, false), 201);
  }
  if (path.startsWith('/community/post/') && method === REQUEST_METHOD.GET) { const post = db.posts.find((item) => item.id === path.split('/').pop()); return post ? ok(postForSchema(post, db, true)) : ok({ detail: 'Not found' }, 404); }
  if (path.startsWith('/community/post/') && method === REQUEST_METHOD.DELETE) { db.posts = db.posts.filter((item) => item.id !== path.split('/').pop()); writeDb(db); return ok(null, 204); }
  if (path === '/community/post-like-dislike' && method === REQUEST_METHOD.POST) {
    const post = db.posts.find((item) => item.id === data.post); if (!post) return ok({ detail: 'Not found' }, 404);
    const reaction = data.reaction_type as 'Like' | 'Dislike'; const current = post.user_reaction;
    if (current === reaction) { const key = reaction === 'Like' ? 'like_count' : 'dislike_count'; post[key] = Math.max(0, Number(post[key] || 0) - 1); post.user_reaction = null; post.reaction_status = 'None'; }
    else { if (current) { const oldKey = current === 'Like' ? 'like_count' : 'dislike_count'; post[oldKey] = Math.max(0, Number(post[oldKey] || 0) - 1); } const key = reaction === 'Like' ? 'like_count' : 'dislike_count'; post[key] = Number(post[key] || 0) + 1; post.user_reaction = reaction; post.reaction_status = reaction; }
    writeDb(db); return ok({ id: `reaction-${post.id}`, reaction_type: reaction, created_at: now(), user: db.user.id, post: post.id });
  }

  if (path === '/research' && method === REQUEST_METHOD.GET) {
    const query = String(data.search || '').toLowerCase(); const type = String(data.type || '').toLowerCase();
    const rows = db.research.filter((item) => (!query || JSON.stringify(item).toLowerCase().includes(query)) && (!type || String(item.evidence_type).toLowerCase() === type)).map((item) => ({ ...item, author: db.user.id, community: db.communities[0], is_saved: db.savedItems.some((saved) => saved.target_id === item.id), saved_item_id: db.savedItems.find((saved) => saved.target_id === item.id)?.id || null }));
    return ok(paginate(rows, data));
  }
  if (path === '/research' && method === REQUEST_METHOD.POST) {
    const item: any = { id: `research-${Date.now()}`, title: data.title || 'Shared research', content: data.content || '', description: data.description || '', summary: data.summary || '', found: data.found || '', studied: data.studied || '', limitations: data.limitations || '', source: data.source || 'TalkHealing demo', research_link: data.research_link || '', evidence_type: data.evidence_type || 'Evidence review', status: data.status || 'Published', author: db.user.id, community: db.communities[0], is_saved: false, saved_item_id: null };
    db.research.unshift(item); writeDb(db); return ok(item, 201);
  }
  if (path.startsWith('/research/') && method === REQUEST_METHOD.GET) { const item = db.research.find((research) => research.id === path.split('/').pop()); return item ? ok(item) : ok({ detail: 'Not found' }, 404); }

  if (path === '/community/saved-item' && method === REQUEST_METHOD.GET) {
    const query = String(data.search || '').toLowerCase(); const type = data.target_type;
    return ok(paginate(db.savedItems.filter((item) => (!type || item.target_type === type) && (!query || `${item.title} ${item.meta}`.toLowerCase().includes(query))), data));
  }
  if (path === '/community/saved-item' && method === REQUEST_METHOD.POST) {
    const targetId = String(data.target_id || ''); const targetType = String(data.target_type || 'CommunityPost'); const existing = db.savedItems.find((item) => item.target_id === targetId && item.target_type === targetType); if (existing) return ok(existing);
    const post = db.posts.find((item) => item.id === targetId); const item = { id: `saved-${Date.now()}`, user: db.user.id, target_type: targetType, target_id: targetId, title: targetType === 'Research' ? db.research.find((research) => research.id === targetId)?.title || 'Saved research' : post?.content || 'Saved post', meta: targetType === 'Research' ? 'Research' : 'Community post', category: targetType === 'Research' ? 'Research' : 'Posts', href: targetType === 'Research' ? `/latest-research?research=${targetId}` : `/?post=${targetId}`, saved_on: now() };
    db.savedItems.push(item); if (post) { post.is_saved = true; post.saved_item_id = item.id; } writeDb(db); return ok(item, 201);
  }
  if (path.startsWith('/community/saved-item/') && method === REQUEST_METHOD.DELETE) { const savedId = path.split('/').pop(); const removed = db.savedItems.find((item) => item.id === savedId); db.savedItems = db.savedItems.filter((item) => item.id !== savedId); const post = db.posts.find((item) => item.id === removed?.target_id); if (post) { post.is_saved = false; post.saved_item_id = null; } writeDb(db); return ok(null, 204); }
  if (path === '/community/comment' && method === REQUEST_METHOD.GET) return ok(paginate(db.comments, data));
  if (path === '/community/comment' && method === REQUEST_METHOD.POST) { const comment = { id: `comment-${Date.now()}`, content: String(data.content || ''), community_post: String(data.community_post || data.post || ''), user: { id: db.user.id, full_name: db.user.full_name, avatar: db.user.avatar }, created_on: now() }; db.comments.push(comment); writeDb(db); return ok(comment, 201); }

  if (path === '/community/search') { const query = String(data.q || '').trim().toLowerCase(); if (query && !db.searchHistory.some((item) => item.query === query)) db.searchHistory.unshift({ id: `search-${Date.now()}`, query }); writeDb(db); return ok({ communities: paginate(db.communities.filter((item) => String(item.community_name).toLowerCase().includes(query)), data), posts: paginate(db.posts.map((post) => postForSchema(post, db, true)).filter((post: any) => String(post.content).toLowerCase().includes(query)), data), results: [] }); }
  if (path === '/community/search-history') return ok(paginate(db.searchHistory.map((item) => ({ id: item.id, query: item.query, search: item.query })), data));
  if (path === '/community/search-history/trending') return ok({ results: ['Heart Health', 'Diabetes Support', 'Mental Wellbeing', 'Caregiver Support'] });
  if (path.startsWith('/community/search-history/') && method === REQUEST_METHOD.DELETE) { db.searchHistory = db.searchHistory.filter((item) => item.id !== path.split('/').pop()); writeDb(db); return ok(null, 204); }
  if (path === '/notification/notification' && method === REQUEST_METHOD.GET) { const unreadOnly = String(data.is_read || '').toLowerCase() === 'false'; const items = db.notifications.filter((item) => !unreadOnly || !item.is_read); return ok({ ...paginate(items, data), unread_count: db.notifications.filter((item) => !item.is_read).length }); }
  if (path.startsWith('/notification/notification/') && method === REQUEST_METHOD.PATCH) { const notification = db.notifications.find((item) => item.id === path.split('/').pop()); if (notification) notification.is_read = true; writeDb(db); return ok(notification || {}); }
  if (path === '/notification/notification/mark-all-read' && method === REQUEST_METHOD.POST) { db.notifications.forEach((item) => { item.is_read = true; }); writeDb(db); return ok({ unread_count: 0 }); }

  if (path === '/categories') return ok({ count: 6, next: null, previous: null, results: ['Heart Health', 'Diabetes', 'Cancer Care', 'Mental Wellbeing', 'Arthritis', 'Chronic Pain'].map((title, index) => ({ id: `category-${index}`, title })) });
  if (path === '/base_user/settings') return ok({ id: 'settings-demo', sms_notification: true, email_notification: true, push_notification: true, user: db.user.id });
  if (path === '/api/faq') return ok({ count: 3, next: null, previous: null, results: [{ id: 'faq-1', question: 'Is TalkHealing medical advice?', answer: 'No. It is a peer-support space.' }, { id: 'faq-2', question: 'Can I use the demo offline?', answer: 'Yes. Your demo data is saved in this browser.' }, { id: 'faq-3', question: 'How do I start a post?', answer: 'Sign in locally, then use the post composer.' }] });
  if (path.startsWith('/global_constant/')) return ok({ count: 0, next: null, previous: null, results: [] });
  return ok({}, 200);
}
