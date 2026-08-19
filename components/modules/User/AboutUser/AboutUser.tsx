import {
  Card,
  Flex,
  Box,
  Image,
  Button,
} from '@mantine/core';
import {
  IconCalendarMonth,
  IconSettings,
} from '@tabler/icons-react';
import { useRouter } from 'next/router';
import React from 'react';
import { format } from 'date-fns';
import { useDisclosure } from '@mantine/hooks';
import { useStores } from '@/models';
import { createStyle } from './AboutUser.styles';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { Images } from '@/public';
import CreatePostModal from '../../Modals/CreatePostModal/CreatePostModal';

const AboutUser = () => {
  const { userStore } = useStores();
  const useStyles = createStyle();
  const { classes } = useStyles();
  const router = useRouter();
  const loggedInUserData = userStore.loggedInUserData?.user;
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <Card withBorder radius="md" p="md" className={classes.cardContainer}>
      <Card.Section
        h={120}
        style={{
          backgroundImage:
            'url(https://media.istockphoto.com/id/1473969678/photo/digital-image-of-light-rays-stripes-lines-with-green-light-abstract-speed-and-motion-in-green.jpg?s=1024x1024&w=is&k=20&c=aX912ARAVBPEySckLFgLdEAyR_1qJ6gxCDpj-HN1zQQ=)',
        }}
      />

      <Flex align="center" justify="space-between">
        <Flex pos="relative" w="120px" mt={-50}>
          <Image
            radius="50%"
            src={loggedInUserData?.avatar || Images.default_profile_avatar}
            width="120px"
            height="120px"
            alt="profile_image"
          />
        </Flex>
        <Box mt={10} className={classes.links}>
          <IconSettings
            width="28px"
            height="28px"
            onClick={() => {
              router.push('/settings');
            }}
          />
        </Box>
      </Flex>

      <div className={classes.user_info}>
        <Flex justify="space-between">

        <BaseText size="xl" className={classes.user_name}>
          {loggedInUserData?.full_name || 'Guest User'}
        </BaseText>
        <Button className={classes.post} onClick={open}>
                  Create Post
        </Button>
        </Flex>
        <BaseText size="sm" className={classes.user_email}>
          {loggedInUserData?.email || 'guest@example.com'}
        </BaseText>
        <Flex className={classes.user_joining}>
          <IconCalendarMonth className={classes.icon} />
          <BaseText size="sm">
            {`Last Active ${loggedInUserData?.last_login ? format(new Date(loggedInUserData.last_login), 'PPPpp') : 'Unknown'}`}

          </BaseText>
        </Flex>
        <Flex className={classes.user_follow}>
          <Flex gap={5}>
            <BaseText color="black">
              {loggedInUserData?.following || '0'}
            </BaseText>
            <BaseText>Following</BaseText>
          </Flex>
          <Flex gap={5}>
            <BaseText color="black">
              {loggedInUserData?.followers || '0'}
            </BaseText>
            <BaseText>Followers</BaseText>
          </Flex>
          <Flex gap={5}>
            <BaseText color="black">
              {loggedInUserData?.posts || '5'}
            </BaseText>
            <BaseText>Posts</BaseText>
          </Flex>
        </Flex>
      </div>
      <CreatePostModal opened={opened} close={close} calledAt="feeds" />
    </Card>

  );
};

export default AboutUser;
