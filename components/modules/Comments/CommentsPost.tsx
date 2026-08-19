/* eslint-disable max-len */
import {
  Container,
  Flex,
  Group,
  Button,
  Title,
  Card,
  Image,
  Stack,
  Box,
  Modal,
  Textarea,
  ActionIcon,
  Menu,
  rem,
} from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { observer } from 'mobx-react-lite';
import { useMediaQuery } from '@mantine/hooks';
import { IconDots } from '@tabler/icons-react';
import { createStyle } from './CommentsPost.style';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { Skeleton } from '@/components/ui/skeleton';
import { Images } from '@/public/index';
import { useStores } from '@/models'; // Import the store hook

const CommentsPost = observer(({ postId }: { postId: string }) => {
  const useStyles = createStyle();
  const { classes } = useStyles();
  const mobileResponsiveBreakPoint = useMediaQuery('(max-width: 37.875em)');

  const { communityStore } = useStores(); // Access the store

  const [loading, setLoading] = useState(true);
  const [pollingInterval, setPollingInterval] = useState(null); // Set interval for polling

  useEffect(() => {
    const fetchComments = async () => {
      setLoading(true);
      const result = await communityStore.getCommentsFeed();
      if (result === 'success') {
        console.log('Comments loaded successfully');
      } else {
        console.error('Failed to load comments');
      }
      setLoading(false);
    };

    fetchComments();

    // Set up polling for dynamic updates
    const interval = setInterval(() => {
      fetchComments(); // Refresh the comments feed
    }, 10000); // Poll every 10 seconds (adjust as needed)

    setPollingInterval(interval);

    return () => {
      clearInterval(interval); // Clean up the interval on component unmount
    };
  }, [communityStore]);

  return (
    <Container maw="100%">
    <Box className={classes.contentBox}>
      <Flex direction="column" gap="sm">
        {loading ? (
          <Stack spacing="sm" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <Card key={index} className={classes.card} shadow="lg">
                <Flex align="center" gap="md">
                  <Skeleton className="h-[46px] w-[46px] rounded-full" />
                  <Stack spacing={8} style={{ flex: 1 }}>
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </Stack>
                </Flex>
              </Card>
            ))}
          </Stack>
        ) : (
          communityStore.feedComments.results
            .filter((comment: any) => comment.community_post === postId) // Replace with the actual post ID
            .map((comment: any) => (
              <Card key={comment.id} className={classes.card} shadow="lg">
                <Flex align="center" justify="space-between">
                  <Box className={classes.userInfo}>
                    <Group spacing={24}>
                      <Image
                        src={comment?.user?.avatar || Images.forumUserImage} // Assuming a profile image field
                        alt="user"
                        width={46}
                        height={46}
                        radius={56}
                        // className={classes.heroImg}
                      />
                      <Stack spacing={5}>
                      <Flex gap={mobileResponsiveBreakPoint ? 10 : 20}>
                        <BaseText size_variant={mobileResponsiveBreakPoint ? 'sm' : 'md'} fontWeight_variant={700}>
                          {comment?.user?.full_name || 'UserName'}
                        </BaseText>
                        <BaseText size_variant={mobileResponsiveBreakPoint ? 'xs' : 'sm'} mt={3} fontWeight_variant={500}>
                          {comment?.created_on || '8:25:19 PM'}
                        </BaseText>
                      </Flex>
                    <BaseText size={mobileResponsiveBreakPoint ? 12 : 16} className={classes.content}>
                      {comment.content}
                    </BaseText>
                      </Stack>
                    </Group>
                  </Box>
                  <Menu withinPortal width="150px" position="bottom-end" shadow="sm">
                          <Menu.Target>
                            <ActionIcon mt={mobileResponsiveBreakPoint ? -25 : 0} variant="subtle" color="gray">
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
                </Flex>
                <Box
                  mt={10}
                  pl={mobileResponsiveBreakPoint ? '0' : 'sm'}
                >
                  <Group className={classes.likes}>
                    <ActionIcon className={classes.forumIcons}>
                      <Icon icon={comment.like_count > 0 ? 'mdi:like' : 'mdi:like-outline'} />
                      <BaseText size_variant="sm" fontWeight_variant={400}>
                        {comment.like_count || '9'}
                      </BaseText>
                    </ActionIcon>

                    <ActionIcon className={classes.forumIcons}>
                      <Icon
                        icon={comment.dislike_count > 0 ? 'mdi:dislike' : 'mdi:dislike-outline'}
                      />
                      <BaseText size_variant="sm" fontWeight_variant={400}>
                        {comment.dislike_count}
                      </BaseText>
                    </ActionIcon>
                  </Group>
                </Box>
              </Card>
            ))
        )}
      </Flex>
    </Box>
    </Container>
  );
});

export default CommentsPost;
