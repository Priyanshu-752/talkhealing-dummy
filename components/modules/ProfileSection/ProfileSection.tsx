import { forwardRef, useState } from 'react';
import {
  IconBuildingCommunity,
  IconChevronDown,
  IconLogout,
  IconSettings,
  IconShadow,
  IconUserCircle,
} from '@tabler/icons-react';
import {
  Group,
  Avatar,
  Text,
  Menu,
  UnstyledButton,
  Button,
  Indicator,
  Modal,
  Loader,
} from '@mantine/core';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useStores } from '@/models';
import { showToast } from '@/components/talk/toast-message';

interface UserButtonProps extends React.ComponentPropsWithoutRef<'button'> {
  image: string | undefined;
  name: string | undefined;
  email: string | undefined;
  icon?: React.ReactNode;
}

const UserButton = forwardRef<HTMLButtonElement, UserButtonProps>(
  ({ image, name, email, icon, ...others }: UserButtonProps, ref) => (
    <UnstyledButton
      ref={ref}
      sx={(theme) => ({
        display: 'block',
        height: '50%',
        width: '100%',
        padding: theme.spacing.md,
        color: theme.colorScheme === 'dark' ? theme.colors.dark[9] : theme.colors.black,

        '&:hover': {
          border: '1px solid dark',
          backgroundColor:
            theme.colorScheme === 'dark' ? theme.colors.dark[8] : theme.colors.gray[0],
        },
      })}
      {...others}
    >
      <Group>
        <Indicator color="teal" position="bottom-end" processing offset={4}>
          <Avatar src={image} radius="xl" />
        </Indicator>

        <div style={{ flex: 1 }}>
          <Text size="sm" weight={500}>
            {name}
          </Text>

          <Text color="dimmed" size="xs">
            {email}
          </Text>
        </div>

        {icon || <IconChevronDown size="1rem" />}
      </Group>
    </UnstyledButton>
  )
);

export function ProfileSection() {
  const { userStore } = useStores();
  const router = useRouter();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loggedInUserData = userStore.loggedInUserData?.user;
  const dropDownItems = [
    {
      id: 1,
      name: 'Profile',
      icon: <IconUserCircle size="1.5rem" />,
      link: `/user-profile?username=${loggedInUserData ? loggedInUserData.full_name : 'guest'}`,
    },
    {
      id: 2,
      name: 'Create Community',
      icon: <IconBuildingCommunity size="1.5rem" />,
      link: '/community',
    },
    {
      id: 3,
      name: 'Settings',
      icon: <IconSettings size="1.5rem" />,
      link: '/settings',
    },
    {
      id: 4,
      name: 'About',
      icon: <IconShadow size="1.5rem" />,
      link: '/about',
    },
  ];

  const logoutFromDropDown = async () => {
    setIsLoggingOut(true);
    try {
      const res = await userStore.logoutUser();
      if (res?.ok) {
        showToast('Logged out.', 'success');
        router.push('/login');
      } else {
        showToast('Unable to log out. Please try again.', 'error');
      }
    } catch (err) {
      showToast('Unable to log out. Please try again.', 'error');
      console.log('Error while logging out from the dropdown section', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Group position="center">
      <Menu
        withArrow
        width={250}
        position="bottom"
        transitionProps={{ transition: 'pop' }}
        withinPortal
      >
        <Menu.Target>
          <UserButton
            image="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=250&q=80"
            name={loggedInUserData?.full_name}
            email={loggedInUserData?.email}
          />
        </Menu.Target>
        <Menu.Dropdown>
          {dropDownItems &&
            dropDownItems.map((dropDownItem) => (
              <Menu.Item key={dropDownItem.id}>
                <Link href={dropDownItem.link.replace(' ', '-')} passHref>
                  <Button variant="" leftIcon={dropDownItem.icon}>
                    {dropDownItem.name}
                  </Button>
                </Link>
              </Menu.Item>
            ))}
          <Menu.Item>
            <Button variant="" leftIcon={<IconLogout size="1.5rem" />} onClick={() => setLogoutModalOpen(true)}>
              Logout
            </Button>
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>

      <Modal
        opened={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Confirm Logout"
        centered
      >
        <Text>Are you sure you want to logout?</Text>
        <Group position="right" mt="md">
          <Button variant="outline" onClick={() => setLogoutModalOpen(false)} disabled={isLoggingOut}>
            Cancel
          </Button>
          <Button color="red" onClick={logoutFromDropDown} disabled={isLoggingOut}>
            {isLoggingOut ? <Loader size="xs" color="white" /> : 'Confirm'}
          </Button>
        </Group>
      </Modal>
    </Group>
  );
}
