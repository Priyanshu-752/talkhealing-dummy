/* eslint-disable max-len */
import {
  Card,
  Group,
  Avatar,
  Text,
  Image,
  Box,
  Flex,
  Stack,
  Menu,
  ActionIcon,
  rem,
} from '@mantine/core';
import { IconDots } from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { format } from 'date-fns';
import { createStyle } from './UserPosts.styles';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { showToast } from '@/components/talk/toast-message';
import { PostInIdCommunityDataType } from '@/models/modules/communities/schemas';
import { useStores } from '@/models/root-store/root-store-context';
import { Images } from '@/public';
import FollowBtn from '../../FollowBtn';
import CardDetailsModal from '../../Modals/CardDetailsModal/CardDetailsModal';

const UserPosts = () => {
  const useStyles = createStyle();
  const { classes } = useStyles();
  const tabResponsivebreakpoint = useMediaQuery('(max-width: 53.5em)');
  const mobileResponsiveBreakPoint = useMediaQuery('(max-width: 37.875em)');
  const [searchText, setSearchText] = useState<string>('');
  const [data, setData] = useState<PostInIdCommunityDataType[]>([]);
  const [selectedCard, setSelectedCard] = useState<PostInIdCommunityDataType | null>(null);
  const [openedPost, { open: openPost, close: closePost }] = useDisclosure(false);
  const { communityStore } = useStores();

  useEffect(() => {
    const fetchData = async () => {
      await communityStore.getPostInIdCommunityData();
      if (communityStore.postInIdCommunityData) {
        const postData = communityStore.postInIdCommunityData.results;
        console.log('Fetched Posts:', postData); // Add this line to check the data
        if (postData) {
          setData(postData);
        }
      }
    };
    fetchData();
  }, [communityStore]);

  const handleCardClick = (user: PostInIdCommunityDataType) => {
    setSelectedCard(user);
    openPost();
  };

  const filteredData = searchText
    ? data.filter((card) => {
        const cardString = [card.content, card.community].join(' ').toLowerCase();
        return cardString.includes(searchText.toLowerCase());
      })
    : data;

  // Debounce function to prevent multiple clicks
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

  // Ensure filteredData is always an array
  const safeFilteredData = Array.isArray(filteredData) ? filteredData : [];

  return (
    <>
      {safeFilteredData.length > 0 ? (
        safeFilteredData.map((post: PostInIdCommunityDataType) => (
          <Card key={post.id} className={classes.card} shadow="lg">
            <Flex align="center" justify="space-between">
              <Box className={classes.userInfo}>
                <Group spacing={10}>
                  <Image
                    src={post.creator?.avatar || Images.person_icon}
                    alt="user"
                    width={56}
                    height={56}
                    radius={56}
                  />
                  <Stack spacing={1}>
                    <BaseText size_variant="md" fontWeight_variant={700}>
                      {post.creator?.full_name || 'Anonymous'}
                    </BaseText>
                    <BaseText size_variant="xs" fontWeight_variant={400}>
                      {post.created_on ? format(new Date(post.created_on), 'PPPpp') : 'Unknown'}
                    </BaseText>
                  </Stack>
                </Group>
              </Box>

              <Group className={classes.likeGroup}>
                <FollowBtn />
                <Menu withinPortal width="150px" position="bottom-end" shadow="sm">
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
                        Share
                      </BaseText>
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
            </Flex>

            <Box
              mt={mobileResponsiveBreakPoint ? 10 : 20}
              pl={mobileResponsiveBreakPoint ? 'sm ' : 'lg'}
            >
              <Flex
                direction="column"
                gap={mobileResponsiveBreakPoint ? 3 : 6}
                mt={mobileResponsiveBreakPoint ? 15 : 0}
              >
                <Box style={{ textAlign: 'left' }}>
                  <BaseText size={mobileResponsiveBreakPoint ? 8 : 14} fontWeight_variant={400}>
                    {post.community?.community_name}
                  </BaseText>
                  <BaseText
                    size={mobileResponsiveBreakPoint ? 12 : 16}
                    className={classes.content}
                    onClick={() => handleCardClick(post)}
                  >
                    {post.content}
                  </BaseText>
                  {post.media && post.media.length > 0 && (
                    <Image
                      className={classes.postImage}
                      src={post.media[0]?.image || Images.product_image}
                      alt="Post Image"
                      width="100%"
                      height="100%"
                      radius={20}
                      mt={10}
                      onClick={() => handleCardClick(post)}
                    />
                  )}
                </Box>
              </Flex>
              <Group className={classes.likes}>
                <ActionIcon
                  className={classes.forumIcons}
                  onClick={() => handleLikeDislike(post.id, 'Like')}
                  disabled={loadingPost === post.id} // Disable while loading
                >
                  <Icon icon={post.like_count > 0 ? 'mdi:like' : 'mdi:like-outline'} />
                  <BaseText size_variant="sm" fontWeight_variant={400}>
                    {post.like_count}
                  </BaseText>
                </ActionIcon>

                <ActionIcon
                  className={classes.forumIcons}
                  onClick={() => handleLikeDislike(post.id, 'Dislike')}
                  disabled={loadingPost === post.id} // Disable while loading
                >
                  <Icon icon={post.dislike_count > 0 ? 'mdi:dislike' : 'mdi:dislike-outline'} />
                  <BaseText size_variant="sm" fontWeight_variant={400}>
                    {post.dislike_count}
                  </BaseText>
                </ActionIcon>
                <ActionIcon className={classes.forumIcons} onClick={() => handleCardClick(post)}>
                  {/* <Box className={classes.forumIcons}> */}
                  <Icon icon="mdi:insert-comment" hFlip />
                  <BaseText size_variant="sm" fontWeight_variant={400}>
                    {post.comment_count}
                  </BaseText>
                  {/* </Box> */}
                </ActionIcon>
                <ActionIcon className={classes.shareIcons}>
                  <Icon icon="mdi:share" hFlip />
                </ActionIcon>
              </Group>
            </Box>
          </Card>
        ))
      ) : (
        <Text>No posts available.</Text> // Add this as a fallback
      )}

      <CardDetailsModal opened={openedPost} close={closePost} cardData={selectedCard} />
    </>
  );
};

export default UserPosts;
