/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable import/extensions */
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  FileButton,
  FileInput,
  Flex,
  Group,
  Menu,
  Textarea,
  TextInput,
  useMantineTheme,
  LoadingOverlay,
} from '@mantine/core';
import { IconCheck, IconX, IconChevronDown, IconPhoto, IconTestPipe, IconWorld } from '@tabler/icons-react';
import { useRef, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { BaseButton } from '@/components/elements/BaseButton/BaseButton';
import { BaseModal } from '@/components/elements/BaseModal/BaseModal';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { translate } from '@/i18n';
import { useStores } from '@/models';
import { showToast } from '@/components/talk/toast-message';
import { showNotification } from '@mantine/notifications';

import MediaWithCloseButton from '../../../elements/MediaWithCloseButton/MediaWithCloseButton';
import { toggleInputBorder } from '@/components/modules/Modals/CreateCommunity/CreateCommunityModal';

interface ModalProps {
  opened: boolean;
  close: any;
  calledAt: string;
}

const CreatePostCommunity: React.FC<ModalProps> = ({ opened, close, calledAt }) => {
  const theme = useMantineTheme();
  const { userStore, communityStore } = useStores();
  const [forumMediadata, setForumMediadata] = useState<any>();
  const [isFocused] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState<string>('Everyone');
  const [textAreaValue, setTextAreaValue] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false); // State for loading overlay

  const closeMediaSection = () => {
    setForumMediadata(undefined);
  };

  const renderMedia = {
    image: () => (
      <MediaWithCloseButton
        src={forumMediadata && URL.createObjectURL(forumMediadata)}
        onClose={closeMediaSection}
        dataToRender="image"
      />
    ),
    video: () => (
      <MediaWithCloseButton
        src={forumMediadata && URL.createObjectURL(forumMediadata)}
        onClose={closeMediaSection}
        dataToRender="video"
      />
    ),
  };

  const fetchCommunities = async () => {
    try {
      await communityStore.getCommunity();
    } catch (error) {
      console.log('fetching communities', error);
    }
  };

  const createPost = async () => {
    setIsCreatingPost(true); // Show loader
    try {
      const communityContentId = await postContent(); // Post text content
      const mediaFormToBeAttached = createMediaFormData(communityContentId); // Create media form
      await postMedia(mediaFormToBeAttached); // Post media in feed
      showNotification({
        title: 'Success',
        message: 'Post created successfully!',
        color: 'green',
        icon: <IconCheck size={18} />,
      });
      showToast('Post shared.', 'success');
    } catch (error) {
      showNotification({
        title: 'Error',
        message: 'There was an error creating the post.',
        color: 'red',
        icon: <IconX size={18} />,
      });
      showToast('Unable to create the post. Please try again.', 'error');
      console.log('ERROR!!!!: while creating post', error);
    } finally {
      setIsCreatingPost(false); // Hide loader
    }
  };

  const postTypeDecider = (place_called: string) => {
    return place_called === 'community' ? 'Community Post' : 'Individual Post';
  };

  const communityBadgeDecider = (place_called: string) => {
    if (place_called === 'community') {
      setSelectedCommunity(communityStore.idCommunityData?.community_name as string);
    }
  };

  const postContent = async () => {
    const attachedContentData = {
      content: textAreaValue,
      post_type: postTypeDecider(calledAt),
      community: communityStore.idCommunityData?.id,
    };
    try {
      const result = await communityStore.postInCommunityContent(attachedContentData);
      if (!result?.ok) throw result;
      return communityStore.postInCommunityData?.id as string; // Returns the community id
    } catch (error) {
      console.log('error while posting content in community', error);
      throw error;
    }
  };

  const attachMediaToFormData = async (mediaData: FormData) => {
    if (forumMediadata?.type.startsWith('image/')) {
      mediaData.append('image', forumMediadata);
    } else {
      mediaData.append('media', forumMediadata);
    }
  };

  const createMediaFormData = (postedContentId: string) => {
    const mediaData = new FormData();
    mediaData.append('community_post', postedContentId);
    attachMediaToFormData(mediaData);
    return mediaData;
  };

  const postMedia = async (mediaForm: FormData) => {
    try {
      const result = await communityStore.createPostInCommunityMedia(mediaForm);
      if (!result?.ok) throw result;
      setForumMediadata(undefined);
      close();
    } catch (error) {
      console.error('error while posting media in community', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchCommunities();
    communityBadgeDecider(calledAt);
  }, []);

  return (
    <BaseModal
      opened={opened}
      onClose={close}
      radius="lg"
      withCloseButton
    >
      <LoadingOverlay
        visible={isCreatingPost}
        overlayBlur={2}
        loaderProps={{ size: 'lg', color: 'green', variant: 'bars' }}
      />

      {/** post content section*/}
      <Box h="auto" w="100%" mt={12}>
        <Textarea
          placeholder="What is happening?!"
          autoFocus
          value={textAreaValue}
          onChange={(e) => setTextAreaValue(e.target.value)}
          style={{ border: isFocused ? '1px solid #000' : undefined, borderRadius: '5px' }}
          styles={{
            input: {
              paddingLeft: '10px',
              fontSize: '16px',
              fontWeight: 500,
            },
          }}
          onFocus={(e) => toggleInputBorder(e, true)}
          onBlur={(e) => toggleInputBorder(e, false)}
        />
        {/* render user posted media */}
        {forumMediadata && forumMediadata.type.startsWith('image/') && (
          <Box mt={12} width={{ base: '200px', md: '380px' }}>
            {renderMedia.image()}
          </Box>
        )}
      </Box>

      {/** post footer section*/}
      <Flex mt={16} justify="end" gap={20} p={2}>
        <FileButton onChange={setForumMediadata}>
          {(props) => (
            <Button {...props} variant="light" color="green">
              <IconPhoto />
            </Button>
          )}
        </FileButton>
        <BaseButton
          style_variant="filled"
          color_variant="lime"
          disabled={textAreaValue.length == 0}
          onClick={createPost}
        >
          Create Post
        </BaseButton>
      </Flex>
    </BaseModal>
  );
};

export default observer(CreatePostCommunity);
