/* eslint-disable @typescript-eslint/no-shadow */
import React from 'react';
import { Menu, Button, Text, Image, Group, Flex, Box } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { createStyle } from './NotificationBell.style';

const NotificationBell = () => {
  const useStyles = createStyle();
  const { classes } = useStyles();
  const notifications = [
    {
      type: 'like',
      profilePic: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=250&q=80',
      userName: 'John Doe',
      time: '2min',
      text: 'liked your post',
    },
    {
      type: 'tag',
      profilePic: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=250&q=80',
      userName: 'Jane Smith',
      time: '5min',
      text: 'tagged you in a post',
    },
    {
      type: 'follow',
      profilePic: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=250&q=80',
      userName: 'Arthur Black',
      time: '10min',
      text: 'started following you',
    },
  ];

  return (
    <Box className={classes.notification}>
    <Menu shadow="md" width={300}>
      <Menu.Target>
        <Button variant="outline" radius="xl">
          <IconBell />
        </Button>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>Notifications</Menu.Label>
        {notifications.map((notification, index) => (
          <Menu.Item key={index}>
            <Group spacing="xs" noWrap>
              <Image
                src={notification.profilePic}
                alt="Profile Pic"
                width={48}
                height={48}
                radius="xl"
              />
              <Flex direction="column">
                <Text size="sm">
                  <Text component="span" weight={500}>
                    {notification.userName}
                  </Text>{' '}
                  {notification.text}
                </Text>
                <Text size="xs" color="dimmed">
                  {notification.time}
                </Text>
              </Flex>
            </Group>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
    </Box>
  );
};

export default NotificationBell;
