import { Images } from '@/public';
import type { Community, Post } from './types';

export const sampleCommunities: Community[] = [
  {
    id: 'sample-heart-health',
    community_name: 'Heart Health',
    community_img:
      'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
    is_member: true,
    membership_status: 'Approved',
  },
  {
    id: 'sample-diabetes-support',
    community_name: 'Diabetes Support',
    community_img:
      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
    is_member: true,
    membership_status: 'Approved',
  },
  {
    id: 'sample-mental-wellbeing',
    community_name: 'Mental Wellbeing',
    community_img:
      'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
  },
  {
    id: 'sample-cancer-care',
    community_name: 'Cancer Care',
    community_img:
      'https://images.unsplash.com/photo-1576765608866-5b51046452be?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
  },
  {
    id: 'sample-caregiver-support',
    community_name: 'Caregiver Support',
    community_img:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
  },
  {
    id: 'sample-chronic-pain',
    community_name: 'Chronic Pain',
    community_img:
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
  },
  {
    id: 'sample-arthritis',
    community_name: 'Arthritis',
    community_img:
      'https://images.unsplash.com/photo-1504159506876-f8338247a14a?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
  },
  {
    id: 'sample-womens-health',
    community_name: "Women’s Health",
    community_img:
      'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=800&h=520&q=86',
    commmunity_type: 'Public',
  },
];

export const samplePosts: Post[] = [
  {
    id: 'sample-post-1',
    created_on: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    content:
      'After surgery, I started with five-minute walks and slowly built from there. Lorem ipsum notes can live here until the API fills in more detailed patient stories.',
    community: sampleCommunities[0],
    creator: {
      full_name: 'James O.',
      avatar: Images.default_profile_avatar,
    },
    comment_count: 18,
    like_count: 124,
    dislike_count: 2,
    reaction_status: 'None',
  },
  {
    id: 'sample-post-2',
    created_on: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    content:
      'Meal planning felt impossible at first, so I made one repeatable breakfast and stopped changing everything at once. The small routine helped more than I expected.',
    community: sampleCommunities[1],
    creator: {
      full_name: 'Priya S.',
      avatar: Images.default_profile_avatar,
    },
    media: [
      {
        image:
          'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&h=720&q=86',
      },
    ],
    comment_count: 31,
    like_count: 212,
    dislike_count: 1,
    reaction_status: 'Like',
  },
  {
    id: 'sample-post-3',
    created_on: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    content:
      'I am trying to explain anxiety to my family without making it sound dramatic. Lorem ipsum placeholder for the longer conversation thread we can wire later.',
    community: sampleCommunities[2],
    creator: {
      full_name: 'Carlos M.',
      avatar: Images.default_profile_avatar,
    },
    comment_count: 46,
    like_count: 178,
    dislike_count: 0,
    reaction_status: 'None',
  },
  {
    id: 'sample-post-4',
    created_on: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
    content:
      'Plain-language research summary: supervised movement, education, and peer encouragement may work best together during cardiac rehabilitation.',
    post_type: 'Research',
    community: { id: 'sample-research', community_name: 'Research', commmunity_type: 'Public' },
    creator: {
      full_name: 'Dr. Leila Hassan',
      avatar: Images.default_profile_avatar,
    },
    comment_count: 12,
    like_count: 94,
    dislike_count: 0,
    reaction_status: 'None',
  },
];
