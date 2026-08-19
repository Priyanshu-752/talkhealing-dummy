'use client';

import { FormEvent, useState } from 'react';
import { FaImage, FaTimes } from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStores } from '@/models';
import { showToast } from './toast-message';

export const CreateCommunityDialog = observer(
  ({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) => {
    const { communityStore, userStore } = useStores();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [communityType, setCommunityType] = useState<'Public' | 'Private'>('Public');
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    if (!open) return null;

    const submit = async (event: FormEvent) => {
      event.preventDefault();
      if (!name.trim()) {
        setMessage('Please enter a community name.');
        return;
      }

      const formData = new FormData();
      formData.append('community_name', name.trim());
      formData.append('description', description.trim());
      formData.append('commmunity_type', communityType);
      const authorId = userStore.loggedInUserData?.user?.id || userStore.userData?.id;
      if (authorId) formData.append('author', authorId);
      if (file) formData.append('community_img', file);

      setLoading(true);
      const result = await communityStore.postCommunity(formData);
      setLoading(false);

      if (result?.ok) {
        setName('');
        setDescription('');
        setCommunityType('Public');
        setFile(null);
        showToast('Community created.', 'success');
        onCreated();
        onClose();
      } else {
        const nextMessage = 'Unable to create community. Please try again.';
        setMessage(nextMessage);
        showToast(nextMessage, 'error');
      }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-4">
        <form onSubmit={submit} className="w-full max-w-md rounded-[16px] bg-white p-5 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-bold">Create community</p>
              <p className="text-sm text-[#687068]">Add a disease or support group.</p>
            </div>
            <button type="button" className="rounded-full p-2 hover:bg-[#eef2e8]" onClick={onClose}>
              <FaTimes size={18} />
            </button>
          </div>

          <div className="space-y-3">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Community name" />
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what members can expect from this community."
              className="min-h-24"
            />
            <label className="block text-sm font-semibold text-[#20231f]">
              <span className="mb-1 block">Community type</span>
              <Select
                value={communityType}
                onChange={(event) => setCommunityType(event.target.value as 'Public' | 'Private')}
              >
                <option value="Public">Public</option>
                <option value="Private">Private</option>
              </Select>
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-[10px] border border-dashed border-[#d9ddd2] p-4 text-sm">
              <span className="flex items-center gap-2 text-[#687068]">
                <FaImage size={18} />
                {file ? file.name : 'Add image'}
              </span>
              <Input type="file" accept="image/*" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
            </label>
            {message && <p className="text-sm text-red-600">{message}</p>}
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create'}</Button>
          </div>
        </form>
      </div>
    );
  }
);
