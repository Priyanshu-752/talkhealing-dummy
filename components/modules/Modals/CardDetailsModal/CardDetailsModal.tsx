/* eslint-disable max-len */
/* eslint-disable import/extensions */
import {
  Box,
  Button,
  FileButton,
  Flex,
  Group,
  Modal,
  Stack,
  Textarea,
  Text,
  Image,
  Menu,
  ActionIcon,
  rem,
} from '@mantine/core';
import { IconMoodSmile, IconDots } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useMediaQuery } from '@mantine/hooks';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { Icon } from '@iconify/react';
import { format } from 'date-fns';
import { showNotification } from '@mantine/notifications';
import { BaseButton } from '@/components/elements/BaseButton/BaseButton';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { showToast } from '@/components/talk/toast-message';
import { useStores } from '@/models';
import { createStyle } from './CardDetails.style';
import MediaWithCloseButton from '../../../elements/MediaWithCloseButton/MediaWithCloseButton';
import FollowBtn from '../../FollowBtn';
import CommentsPost from '../../Comments/CommentsPost';
import { PostInIdHomeDataType } from '@/models/modules/home/schemas';

const CardDetailsModal = ({
  opened,
  close,
  cardData,
}: {
  opened: boolean;
  close: () => void;
  cardData: any;
}) => {
  const mobileResponsiveBreakPoint = useMediaQuery('(max-width: 37.875em)');
  const useStyles = createStyle();
  const { classes } = useStyles();
  const { communityStore } = useStores();
  const [forumMediadata, setForumMediadata] = useState<File | null>(null);
  const [data, setData] = useState<PostInIdHomeDataType[]>([]);
  const [textAreaValue, setTextAreaValue] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  // const [forumMediadata, setForumMediadata] = useState<File | null>(null);
  const [loadingComment, setLoadingComment] = useState(''); // State to track loading
  useEffect(() => {
    // Fetch communities data if not already fetched
    if (!communityStore.idCommunityData) {
      communityStore.getCommunity();
    }
  }, [communityStore]);

  const closeMediaSection = () => {
    setForumMediadata(null);
  };

  const renderMedia = {
    image: () => (
      <MediaWithCloseButton
        src={forumMediadata ? URL.createObjectURL(forumMediadata) : ''}
        onClose={closeMediaSection}
        dataToRender="image"
      />
    ),
    video: () => (
      <MediaWithCloseButton
        src={forumMediadata ? URL.createObjectURL(forumMediadata) : ''}
        onClose={closeMediaSection}
        dataToRender="video"
      />
    ),
  };

  const createPost = async () => {
    try {
      const communityContentId = await postContent();
      const mediaFormToBeAttached = createMediaFormData(communityContentId);
      await postMedia(mediaFormToBeAttached);
      showToast('Post shared.', 'success');
    } catch (error) {
      showToast('Unable to create the post. Please try again.', 'error');
      console.error('ERROR!!!!: while creating post', error);
    }
  };

  const postContent = async () => {
    const attachedContentData = {
      content: textAreaValue,
      community: communityStore.idCommunityData?.id,
    };
    try {
      const result = await communityStore.postInCommunityContent(attachedContentData);
      if (!result?.ok) throw result;
      console.log('Posted content in community successfully');
      return communityStore.postInCommunityData?.id as string;
    } catch (error) {
      console.error('Error while posting content in community', error);
      throw error;
    }
  };

  const attachMediaToFormData = (mediaData: FormData) => {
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
      console.log('Posted media in community successfully');
      setForumMediadata(null);
      close();
    } catch (error) {
      console.error('Error while posting media in community', error);
      throw error;
    }
  };

  const handleEmojiClick = (emoji: EmojiClickData) => {
    setTextAreaValue((prevValue) => prevValue + emoji.emoji);
    setShowEmojiPicker(false);
  };

  const postComment = async () => {
    setLoadingComment(true); // Set loading state
    try {
      const commentData = {
        content: textAreaValue,
        community_post: cardData.id, // Use the post ID from cardData
      };

      const response = await communityStore.postCommentFeed(commentData);

      if (response?.ok) {
        console.log('Comment posted successfully');

        // Reset the textarea
        setTextAreaValue('');

        // Fetch updated comments for the post (optional)
        // communityStore.getCommentsFeed(cardData.id);

        showNotification({
          title: 'Success',
          message: 'Your comment has been posted successfully!',
          color: 'green',
        });
        showToast('Comment posted.', 'success');
      } else {
        showNotification({
          title: 'Error',
          message: 'Failed to post your comment. Please try again.',
          color: 'red',
        });
        showToast('Unable to post comment. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error posting comment:', error);

      // Show error notification in case of exception
      showNotification({
        title: 'Error',
        message: 'An error occurred. Please try again later.',
        color: 'red',
      });
      showToast('Unable to post comment. Please try again.', 'error');
    } finally {
      setLoadingComment(false); // Clear loading state
    }
  };

  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  const [loadingPost, setLoadingPost] = useState<string | null>(null); // Track loading state per post

  const handleLikeDislike = debounce(async (postId: string, reactionType: 'Like' | 'Dislike') => {
    if (loadingPost === postId) return; // Prevent multiple simultaneous requests

    setLoadingPost(postId); // Set loading state
    try {
      const result = await communityStore.postLikeDislike({
        post: postId,
        reaction_type: reactionType,
      });

      if (result?.ok) {
        setData((prevData) =>
          prevData.map((post) => {
            if (post.id === postId) {
              return {
                ...post,
                like_count: reactionType === 'Like' ? post.like_count + 1 : post.like_count,
                dislike_count:
                  reactionType === 'Dislike' ? post.dislike_count + 1 : post.dislike_count,
              };
            }
            return post;
          })
        );
        showToast('Post liked.', 'success');
      } else {
        showToast('Unable to update reaction. Please try again.', 'error');
        console.error('API response was not successful:', result);
      }
    } catch (error) {
      showToast('Unable to update reaction. Please try again.', 'error');
      console.error('Failed to update like/dislike state:', error);
    } finally {
      setLoadingPost(null); // Clear loading state
    }
  }, 500); // 500ms debounce delay

  return (
    <Modal opened={opened} onClose={close} size="xl">
      {cardData && (
        <Box h="100%" w="100%" mt={12}>
          <Box>
            <Flex align="center" justify="space-between">
              <Box className={classes.userInfo}>
                <Group spacing={10}>
                  <Image
                    src={cardData.creator?.avatar || '/path-to-default-avatar'}
                    alt="user"
                    width={56}
                    height={56}
                    radius={56}
                  />
                  <Stack spacing={1}>
                    <BaseText size_variant="md" fontWeight_variant={700}>
                      {cardData.creator?.full_name || 'Anonymous'}
                    </BaseText>
                    <BaseText size_variant="sm" fontWeight_variant={500}>
                      {cardData.created_on
                        ? format(new Date(cardData.created_on), 'PPp')
                        : 'Unknown'}
                    </BaseText>
                  </Stack>
                </Group>
              </Box>

              <Box>
                <Group>
                  <FollowBtn />
                  <Menu withinPortal position="bottom-end" shadow="sm">
                    <Menu.Target>
                      <ActionIcon variant="subtle" color="gray">
                        <IconDots style={{ width: rem(16), height: rem(16) }} />
                      </ActionIcon>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item color="red">
                        <BaseText fw="bold" size="md">
                          Delete
                        </BaseText>
                      </Menu.Item>
                      <Menu.Item>
                        <BaseText fw="bold" size="md">
                          Edit
                        </BaseText>
                      </Menu.Item>
                      <Menu.Item>
                        <BaseText fw="bold" size="md">
                          Add to Favourites
                        </BaseText>
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Group>
              </Box>
            </Flex>

            <Box
              mt={mobileResponsiveBreakPoint ? 10 : 20}
              pl={mobileResponsiveBreakPoint ? '0' : 'sm'}
            >
              <Flex
                direction="column"
                gap={mobileResponsiveBreakPoint ? 3 : 6}
                mt={mobileResponsiveBreakPoint ? 15 : 0}
              >
                <Box style={{ textAlign: 'left' }}>
                  <BaseText size_variant="xs" fontWeight_variant={600} className={classes.communityName}>
                  {cardData.community?.community_name}
                  </BaseText>
                  <BaseText size={mobileResponsiveBreakPoint ? 12 : 16} className={classes.content}>
                    {cardData.content}
                  </BaseText>
                  {cardData.media && cardData.media.length > 0 && (
                    <Image
                      className={classes.postImage}
                      src={cardData.media[0]?.image || '/path-to-default-image'}
                      alt="Post Image"
                      width="100%"
                      height="100%"
                      radius={20}
                      mt={10}
                    />
                  )}
                </Box>
              </Flex>
              <Group className={classes.likes} pl={mobileResponsiveBreakPoint ? 'lg' : 'xs'}>
                <ActionIcon
                  className={classes.forumIcons}
                  onClick={() => handleLikeDislike(cardData.id, 'Like')}
                  disabled={loadingPost === cardData.id}
                >
                  <Icon icon={cardData.like_count > 0 ? 'mdi:like' : 'mdi:like-outline'} />
                  <BaseText size_variant="sm" fontWeight_variant={400}>
                    {cardData.like_count}
                  </BaseText>
                </ActionIcon>

                <ActionIcon
                  className={classes.forumIcons}
                  onClick={() => handleLikeDislike(cardData.id, 'Dislike')}
                  disabled={loadingPost === cardData.id} // Disable while loading
                >
                  <Icon icon={cardData.dislike_count > 0 ? 'mdi:dislike' : 'mdi:dislike-outline'} />
                  <BaseText size_variant="sm" fontWeight_variant={400}>
                    {cardData.dislike_count}
                  </BaseText>
                </ActionIcon>
                <ActionIcon className={classes.forumIcons}>
                  <Icon icon="mdi:insert-comment" hFlip />
                  <BaseText size_variant="sm" fontWeight_variant={400}>
                    {cardData.comment_count}
                  </BaseText>
                </ActionIcon>
                <ActionIcon className={classes.shareIcons}>
                  <Icon icon="mdi:share" hFlip />
                </ActionIcon>
              </Group>
            </Box>
          </Box>

          {/* Comment Section */}
          <div className={classes.commentSection}>
            <BaseText fontWeight_variant={600}>Comments</BaseText>
            <Box style={{ position: 'relative' }}>
              <Textarea
                placeholder="Add your own comment"
                value={textAreaValue}
                onChange={(event) => setTextAreaValue(event.currentTarget.value)}
              />
              {showEmojiPicker && (
                <Box
                  style={{
                    position: 'absolute',
                    bottom: '0',
                    right: '-35px',
                    zIndex: 10,
                    width: mobileResponsiveBreakPoint ? '90vw' : '400px',
                    maxHeight: '350px',
                    overflowY: 'auto',
                  }}
                >
                  <EmojiPicker onEmojiClick={handleEmojiClick} />
                </Box>
              )}
            </Box>

            {/* Post Comment Button */}
            <Flex mt={16} justify="end" p={2}>
              <Button
                variant="outline"
                color="blue"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
              >
                <IconMoodSmile />
              </Button>
              <BaseButton
                style_variant="filled"
                color_variant="lime"
                disabled={!textAreaValue || loadingComment}
                onClick={postComment}
              >
                {loadingComment ? 'Posting...' : 'Post'}
              </BaseButton>
            </Flex>
          </div>

          {/* Comments Post Component */}
          <CommentsPost postId={cardData.id} />
        </Box>
      )}
    </Modal>
  );
};

export default observer(CardDetailsModal);
