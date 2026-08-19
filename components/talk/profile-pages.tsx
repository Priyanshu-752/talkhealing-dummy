'use client';

import { FormEvent, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { FaCamera, FaCog, FaTimes, FaUserCircle } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useStores } from '@/models';
import { Images } from '@/public';
import { PostCard } from './post-card';
import { PostDialog } from './post-dialog';
import { applyPostReaction, getPostReaction } from './post-utils';
import { toPlain, toPlainList } from './mst-snapshot';
import { showToast } from './toast-message';
import type { Post } from './types';

export const UserProfilePage = observer(() => {
  const { userStore, communityStore } = useStores();
  const user = userStore.loggedInUserData?.user || userStore.userData;
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [editMessage, setEditMessage] = useState('');

  useEffect(() => {
    if (!userStore.userData) {
      userStore.getLoginUserData();
    }
  }, [userStore]);

  useEffect(() => {
    communityStore.getPostInIdCommunityData().then(() => {
      const allPosts = toPlainList<Post>(communityStore.postInIdCommunityData?.results);
      setPosts(user?.id ? allPosts.filter((post) => typeof post.creator === 'object' && post.creator?.id === user.id) : allPosts);
    });
  }, [communityStore, user?.id]);

  const reactToPost = async (postId: string, reaction: 'Like' | 'Dislike') => {
    const currentReaction = getPostReaction(posts.find((post) => post.id === postId) || selectedPost || ({} as Post));
    const result = await communityStore.postLikeDislike({ post: postId, reaction_type: reaction });
    if (result?.ok) {
      setPosts((currentPosts) =>
        currentPosts.map((post) => (post.id === postId ? applyPostReaction(post, reaction) : post))
      );
      setSelectedPost((current) =>
        current?.id === postId ? applyPostReaction(current, reaction) : current
      );
      showToast(currentReaction === reaction ? 'Like removed.' : 'Post liked.', 'success');
    } else {
      showToast('Unable to update reaction. Please try again.', 'error');
    }
  };

  const openEdit = () => {
    setEditName(user?.full_name || '');
    setEditFile(null);
    setAvatarPreview('');
    setEditMessage('');
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditFile(null);
    setAvatarPreview('');
    setEditMessage('');
  };

  const changeAvatar = (file?: File | null) => {
    setEditFile(file || null);
    setAvatarPreview(file ? URL.createObjectURL(file) : '');
  };

  const submitProfileUpdate = async (event: FormEvent) => {
    event.preventDefault();
    if (!editName.trim()) return;

    const formData = new FormData();
    formData.append('full_name', editName.trim());
    if (editFile) formData.append('avatar', editFile, editFile.name);

    setSaving(true);
    setEditMessage('');
    const result = await userStore.editUser(formData);
    setSaving(false);

    if (result?.ok) {
      const nextUser = userStore.loggedInUserData?.user || userStore.userData;
      setPosts((currentPosts) =>
        currentPosts.map((post) => {
          if (typeof post.creator !== 'object' || post.creator?.id !== nextUser?.id) return post;
          return {
            ...post,
            creator: {
              ...post.creator,
              full_name: nextUser?.full_name || post.creator.full_name,
              avatar: nextUser?.avatar || post.creator.avatar,
            },
          };
        })
      );
      setSelectedPost((current) => {
        if (!current || typeof current.creator !== 'object' || current.creator?.id !== nextUser?.id) return current;
        return {
          ...current,
          creator: {
            ...current.creator,
            full_name: nextUser?.full_name || current.creator.full_name,
            avatar: nextUser?.avatar || current.creator.avatar,
          },
        };
      });
      closeEdit();
      showToast('Profile updated.', 'success');
    } else {
      const nextMessage = 'Unable to update profile. Please check the details and try again.';
      setEditMessage(nextMessage);
      showToast(nextMessage, 'error');
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
      <section className="space-y-5">
        <Card className="p-5">
          <h1 className="text-2xl font-bold">Posts</h1>
          <p className="text-sm text-[#687068]">Your profile activity and community posts.</p>
        </Card>
        {posts.length === 0 ? (
          <Card className="p-6 text-sm text-[#687068]">No posts yet.</Card>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id || post.content}
              post={post}
              onOpen={(nextPost) => {
                setSelectedPost(toPlain<Post>(nextPost));
                setDialogOpen(true);
              }}
              onReact={reactToPost}
            />
          ))
        )}
      </section>
      <Card className="h-fit p-5">
        <img src={user?.avatar || Images.default_profile_avatar} alt={user?.full_name || 'Profile'} className="h-24 w-24 rounded-full object-cover" />
        <h2 className="mt-4 text-xl font-bold">{user?.full_name || 'Guest user'}</h2>
        <p className="text-sm text-[#687068]">{user?.email || 'Login to see your account details.'}</p>
        <Button className="mt-5 w-full" onClick={openEdit} disabled={!user?.id}>
          <FaCamera size={16} />
          Edit profile
        </Button>
        <Button className="mt-5 w-full" variant="outline" asChild>
          <a href="/settings"><FaCog size={16} /> Settings</a>
        </Button>
      </Card>
      <PostDialog post={selectedPost} open={dialogOpen} onClose={() => setDialogOpen(false)} onReact={reactToPost} />

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
          <form onSubmit={submitProfileUpdate} className="w-full max-w-md rounded-[16px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-bold">Edit profile</p>
                <p className="text-sm text-[#687068]">Update your name and profile photo.</p>
              </div>
              <button type="button" className="rounded-full p-2 hover:bg-[#eef2e8]" onClick={closeEdit} aria-label="Close">
                <FaTimes size={18} />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={avatarPreview || user?.avatar || Images.default_profile_avatar}
                alt={editName || 'Profile'}
                className="h-20 w-20 rounded-full object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#d9ddd2] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#eef2e8]">
                <FaCamera size={16} />
                Change photo
                <Input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => changeAvatar(event.target.files?.[0])}
                />
              </label>
            </div>

            <label className="mt-4 block text-sm font-semibold text-[#20231f]">
              <span className="mb-1 block">Name</span>
              <Input value={editName} onChange={(event) => setEditName(event.target.value)} placeholder="Your name" />
            </label>

            {editMessage && <p className="mt-3 text-sm text-red-600">{editMessage}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeEdit}>Cancel</Button>
              <Button type="submit" disabled={saving || !editName.trim()}>{saving ? 'Saving...' : 'Save changes'}</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
});

export const SettingsPage = observer(() => {
  const { userStore, settingsStore } = useStores();
  const user = userStore.loggedInUserData?.user;
  const [settings, setSettings] = useState({
    push_notification: false,
    email_notification: false,
    sms_notification: false,
  });

  useEffect(() => {
    settingsStore.getSettings().then((result) => {
      if (result?.ok && settingsStore.settings) {
        setSettings({
          push_notification: Boolean(settingsStore.settings.push_notification),
          email_notification: Boolean(settingsStore.settings.email_notification),
          sms_notification: Boolean(settingsStore.settings.sms_notification),
        });
      }
    });
  }, [settingsStore]);

  const updateSetting = (key: keyof typeof settings) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    settingsStore.editSettings(next).then((result) => {
      showToast(
        result?.ok ? 'Settings updated.' : 'Unable to update settings.',
        result?.ok ? 'success' : 'error'
      );
      if (!result?.ok) setSettings(settings);
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Card className="mb-5 flex items-center gap-4 p-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2e8] text-[#0f5a3a]">
          <FaUserCircle />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-[#687068]">{user?.email || 'Manage your account preferences.'}</p>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-bold">Notifications</h2>
        {[
          ['push_notification', 'Push notifications'],
          ['email_notification', 'Email notifications'],
          ['sms_notification', 'SMS notifications'],
        ].map(([key, label]) => (
          <div key={key} className="flex items-center justify-between border-t border-[#e7e9e3] py-4 first:border-t-0">
            <p className="font-medium">{label}</p>
            <button
              onClick={() => updateSetting(key as keyof typeof settings)}
              className={`relative h-7 w-12 rounded-full transition ${settings[key as keyof typeof settings] ? 'bg-[#0f5a3a]' : 'bg-[#d9ddd2]'}`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                  settings[key as keyof typeof settings] ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        ))}
      </Card>
    </div>
  );
});
