export type Creator = {
  id?: string | null;
  full_name?: string | null;
  avatar?: string | null;
};

export type Community = {
  id?: string | null;
  created_on?: string | null;
  edited_on?: string | null;
  _data?: unknown;
  community_name?: string | null;
  community_img?: string | null;
  commmunity_type?: 'Public' | 'Private' | 'Restricted' | string | null;
  author?: string | null;
  member?: unknown;
  is_member?: boolean | null;
  membership_id?: string | null;
  membership_status?: string | null;
  current_user_role?: string | null;
  description?: string | null;
  guidelines?: string | null;
  review_first_post?: boolean | null;
  review_research_posts?: boolean | null;
  posting_paused_until?: string | null;
  posting_paused_reason?: string | null;
  is_archived?: boolean | null;
  posting_controls?: Record<string, unknown> | null;
  member_count?: number | string | null;
  post_count?: number | string | null;
  active_member_count?: number | string | null;
  latest_activity_on?: string | null;
  new_conversation_count?: number | string | null;
  latest_post_preview?: string | null;
  moderators?: Array<{
    membership_id?: string | null;
    role?: string | null;
    user?: {
      id?: string | null;
      full_name?: string | null;
      avatar?: string | null;
    } | null;
  }> | null;
};

export type Post = {
  id?: string | null;
  created_on?: string | null;
  content?: string | null;
  post_type?: string | null;
  content_type?: 'Text' | 'Photo' | 'Video' | 'Research' | string | null;
  status?: string | null;
  research_title?: string | null;
  research_link?: string | null;
  research_source?: string | null;
  research?: string | ResearchDetail | null;
  research_detail?: ResearchDetail | null;
  community?: Community | string | null;
  creator?: Creator | string | null;
  comment_count?: number | null;
  like_count?: number | null;
  dislike_count?: number | null;
  user_reaction?: 'Like' | 'Dislike' | null;
  reaction_status?: 'Like' | 'Dislike' | 'None' | null;
  is_saved?: boolean | null;
  saved_item_id?: string | null;
  media?: Array<{ image?: string | null; media?: string | null; media_type?: string | null }> | null;
};

export type ResearchDetail = {
  id?: string | null;
  title?: string | null;
  content?: string | null;
  description?: string | null;
  summary?: string | null;
  found?: string | null;
  studied?: string | null;
  limitations?: string | null;
  source?: string | null;
  research_link?: string | null;
  evidence_type?: string | null;
  status?: string | null;
};

export type Comment = {
  id?: string | null;
  content?: string | null;
  community_post?: string | null;
  user?: Creator | null;
  created_on?: string | null;
};
