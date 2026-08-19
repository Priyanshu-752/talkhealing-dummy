import { IconCake, IconDots, IconHeart } from '@tabler/icons-react';
import {
  Card,
  Image,
  Text,
  Group,
  Badge,
  Button,
  ActionIcon,
  Title,
  Menu,
  rem,
  useMantineTheme,
  Stack,
  Flex,
} from '@mantine/core';
import router from 'next/router';
import { useDisclosure } from '@mantine/hooks';
import { useEffect } from 'react';
import { Images } from '@/public/index';
import { BaseButton } from '@/components/elements/BaseButton/BaseButton';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { createStyle } from './AboutCommunity.style';
import CreatePostCommunity from '../Modals/CreatePostCommunity/CreatePostCommunity';
import JoinNowBtn from '../JoinNowBtn';

const AboutCommunity = ({ communityName }) => {
  const theme = useMantineTheme();
  const useStyles = createStyle();
  const { classes } = useStyles();
  // const { members, ranking, title, createdOn, online, communityName } = mockdata;
  const [opened, { open, close }] = useDisclosure(false);

  useEffect(() => {
    // Logic to fetch the community details based on the communityName
    if (communityName) {
      console.log('Fetching data for:', communityName);
      // Fetch the community data here
    }
  }, [communityName]);

  return (
    <>
    <Card withBorder radius="md" p="md" className={classes.cardContainer}>
      {/**Card header  */}
      <Card.Section inheritPadding py="xs">
      <Flex pos="relative" mt={5}>
      <Image
        src="/image/ApparelCategories.png"
        alt="community"
        height={200}
        width="100%"
        radius="sm"
      />
      </Flex>
        <Flex justify="space-between" align="center" mt={20}>
          <BaseText fontWeight_variant={700} size_variant="md">
            About Community
          </BaseText>
          <Menu withinPortal position="bottom-end" shadow="sm">
            <Menu.Target>
              <ActionIcon variant="subtle" color="gray">
                <IconDots style={{ width: rem(16), height: rem(16) }} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item>
                <Text fw="sm" size="md">
                  Report Community
                </Text>
              </Menu.Item>
              <Menu.Item>
                <Text fw="sm" size="md">
                  Add to Favourites
                </Text>
              </Menu.Item>
              <Menu.Item>
                <Text fw="sm" size="md">
                  Mute {communityName}
                </Text>
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Flex>
      </Card.Section>

      <Card.Section inheritPadding py="xs">
          <Flex gap={20} justify="space-between" align="center">
        <Stack>
          <BaseText fontWeight_variant={600} size_variant="md">
            {communityName}
          </BaseText>
          <Flex gap={5} align="center">
            <IconCake />
            <BaseText fontWeight_variant={400} size_variant="sm">
              Created on 08/09/2024
            </BaseText>
          </Flex>
        </Stack>
          <JoinNowBtn />
          </Flex>
      </Card.Section>

      <Card.Section withBorder inheritPadding py="xs">
        <Flex align="center" justify="space-between">
          <Flex direction="column" gap={5}>
            <BaseText fontWeight_variant={600}>20k</BaseText>
            <BaseText fontWeight_variant={400} size_variant="xs">
              Members
            </BaseText>
          </Flex>
          <Flex direction="column" gap={5}>
            <BaseText fontWeight_variant={600}>
              <Flex gap={2} align="center">
                {' '}
                <Badge
                  sx={{
                    borderRadius: '100%',
                    background: theme.colors.green[0],

                    // width: 5,
                  }}
                />
                Online
              </Flex>
            </BaseText>
            <BaseText fontWeight_variant={400} size_variant="xs">
              Socializing
            </BaseText>
          </Flex>
          <Flex direction="column" gap={5}>
            <BaseText fontWeight_variant={600}>UnRanked</BaseText>
            <BaseText fontWeight_variant={400} size_variant="xs">
              Ranked By Size
            </BaseText>
          </Flex>
        </Flex>
      </Card.Section>
      {/* create post */}
      <Card.Section withBorder p="md">
        <BaseButton
          style_variant="filled"
          color_variant="blue"
          fullWidth
          onClick={() => { open(); }}
        >
          <Text>Create post</Text>
        </BaseButton>
      </Card.Section>
    </Card>
    <CreatePostCommunity
      opened={opened}
      close={close}
      calledAt="join"
    />
    </>
  );
};

export default AboutCommunity;
