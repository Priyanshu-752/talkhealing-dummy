import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  FileButton,
  Flex,
  Group,
  Menu,
  Textarea,
  LoadingOverlay,
  useMantineTheme,
} from '@mantine/core';
import {
  IconChevronDown,
  IconPhoto,
  IconTestPipe,
  IconWorld,
  IconCheck,
  IconX,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { showNotification } from '@mantine/notifications';
import { BaseButton } from '@/components/elements/BaseButton/BaseButton';
import { BaseModal } from '@/components/elements/BaseModal/BaseModal';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { showToast } from '@/components/talk/toast-message';
import { useStores } from '@/models';

import MediaWithCloseButton from '../../../elements/MediaWithCloseButton/MediaWithCloseButton';

const CreatePostModal: React.FC<ModalProps> = ({ opened, close, calledAt }) => {
  const theme = useMantineTheme();
  const { userStore, communityStore } = useStores();
  const [forumMediadata, setForumMediadata] = useState<File | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState<string>('Everyone');
  const [textAreaValue, setTextAreaValue] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false);

  const closeMediaSection = () => {
    setForumMediadata(null);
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
    setIsCreatingPost(true);
    try {
      const communityContentId = await postContent();
      if (forumMediadata) {
        const mediaFormToBeAttached = createMediaFormData(communityContentId);
        await postMedia(mediaFormToBeAttached);
      } else {
        close();
        showNotification({
          title: 'Success',
          message: 'Post created successfully!',
          color: 'green',
          icon: <IconCheck size={18} />,
        });
        showToast('Post shared.', 'success');
        window.location.reload();
      }
    } catch (error) {
      showNotification({
        title: 'Error',
        message: 'There was an error creating the post.',
        color: 'red',
        icon: <IconX size={18} />,
      });
      showToast('Unable to create the post. Please try again.', 'error');
      console.log('ERROR!!!!: while creating post  ', error);
    } finally {
      setIsCreatingPost(false);
    }
  };

  const postTypeDecider = (place_called: string) => {
    if (place_called === 'community') {
      return 'Community Post';
    }
    return 'Individual Post';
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
      console.log('posted content in community successfully');
      return communityStore.postInCommunityData?.id as string;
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
      console.log('posted media in community successfully');
      setForumMediadata(null);
      close();
      showNotification({
        title: 'Success',
        message: 'Post with media created successfully!',
        color: 'green',
        icon: <IconCheck />,
      });
      showToast('Post shared.', 'success');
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
    <BaseModal opened={opened} onClose={close} radius="lg" withCloseButton>
      <LoadingOverlay
        visible={isCreatingPost}
        overlayBlur={2}
        loaderProps={{ size: 'lg', color: 'green', variant: 'bars' }}
      />

      <Flex align="center" gap={20}>
        <Avatar src={userStore.loggedInUserData?.user.avatar} alt="user-avatar" />
        <Menu
          shadow="xl"
          width={200}
          styles={{
            dropdown: {
              overflowY: 'scroll',
              height: '60%',
              cursor: 'pointer',
            },
          }}
        >
          <Menu.Target>
            <Badge variant="gradient" size="md" style={{ cursor: 'pointer' }}>
              <Group spacing="xs">
                {selectedCommunity}
                <IconChevronDown size={14} />
              </Group>
            </Badge>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Label>
              <BaseText color={theme.colors.black[4]} fw={700} fz={18}>
                Choose Audience
              </BaseText>
            </Menu.Label>
            <Menu.Item
              icon={<IconWorld size={14} />}
              onClick={() => {
                setSelectedCommunity('Everyone');
              }}
            >
              <BaseText color={theme.colors.black[4]} fw={500} fz={15}>
                Everyone
              </BaseText>
            </Menu.Item>
            <Divider />

            <Menu.Label>
              <BaseText color={theme.colors.black[4]} fw={600} fz={16}>
                My Communities
              </BaseText>
            </Menu.Label>
            {communityStore.communityData?.results.map((community) => (
              <Menu.Item
                icon={<IconTestPipe />}
                onClick={() => {
                  setSelectedCommunity(community.community_name);
                }}
                key={community.id}
              >
                <BaseText color={theme.colors.black[4]} fw={500} fz={15}>
                  {community.community_name}
                </BaseText>
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      </Flex>

      {/* post content section */}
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
          onFocus={(e) => setIsFocused(true)}
          onBlur={(e) => setIsFocused(false)}
        />
        {/* render user posted media */}
        {forumMediadata && forumMediadata.type.startsWith('image/') && (
          <Box mt={12} width={{ base: '200px', md: '380px' }}>
            {renderMedia.image()}
          </Box>
        )}
      </Box>

      {/* post footer section */}
      <Flex mt={16} justify="end" gap={20} p={2}>
        <FileButton onChange={setForumMediadata} disabled={isCreatingPost}>
          {(props) => (
            <Button {...props} variant="dark" color="green" disabled={isCreatingPost}>
              <IconPhoto />
            </Button>
          )}
        </FileButton>
        <BaseButton
          style_variant="filled"
          color_variant="lime"
          disabled={textAreaValue.length === 0 || isCreatingPost}
          onClick={createPost}
        >
          Create Post
        </BaseButton>
      </Flex>
    </BaseModal>
  );
};

export default observer(CreatePostModal);
