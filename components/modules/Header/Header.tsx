/* eslint-disable import/extensions */
import {
  Box,
  Button,
  Container,
  Flex,
  Group,
  Image,
  Menu,
  NavLink,
  useMantineTheme,
} from '@mantine/core';

import { useMediaQuery } from '@mantine/hooks';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { IconBell } from '@tabler/icons-react';
import { BaseButton } from '@/components/elements/BaseButton/BaseButton';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { SearchInput } from '@/components/elements/SearchInput/SearchInput';
import { useStores } from '@/models';
import { Images } from '@/public';
import { ProfileSection } from '../ProfileSection/ProfileSection';
import { createStyle } from './Header.style';
import HeaderMobile from './HeaderMobile';
import AuthButtons from '@/components/modules/AuthBtns/AuthButtons';
import NotificationBell from '../NotificationBell/NotificationBell';

function Header() {
  const theme = useMantineTheme();
  const useStyles = createStyle();
  const { classes } = useStyles();
  const router = useRouter();
  const isMobileView = useMediaQuery('(max-width: 69.0625em)');
  const { userStore } = useStores();

  if (isMobileView) {
    return (
      <Container maw="100%" className={classes.containerMobile}>
        <Group spacing={15}>
          <HeaderMobile />
          <Link href="/">
            <Image src={Images.talkhealingLogo} width="134.008px" height="24px" />
          </Link>
          <NotificationBell />
        </Group>
      </Container>
    );
  }
  // console.log("logged in", userStore.is_logged_in);
  const showProfile = userStore.is_logged_in;

  return (
    <Container maw="100%">
      <Box className={classes.containerBox}>
        {/**Header mainHeading */}
        <Flex justify="space-between" align="center" mt="10px">
          <Link href="/">
            <Image src={Images.talkhealingLogo} width="134.008px" height="24px" />
          </Link>

          <Group spacing={25}>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <BaseText
                fontWeight_variant={700}
                color={theme.colors.black[9]}
                style={{ cursor: 'pointer' }}
              >
                Home
              </BaseText>
            </Link>
            <Link href="/community" style={{ textDecoration: 'none' }}>
              <BaseText
                fontWeight_variant={700}
                color={theme.colors.black[9]}
                style={{ cursor: 'pointer' }}
              >
                Community
              </BaseText>
            </Link>
          </Group>

          <Flex justify="space-between" gap={10}>
            <SearchInput placeholder="Search..." />
            <NotificationBell />
          </Flex>
          {/* <Group>
            <BaseButton style_variant="filled" className={classes.loginButton} color_variant="lime">
              <BaseText
                size={15}
                fontWeight_variant={700}
                onClick={() => {
                  router.push('/login');
                }}
                txtkey="global.button.login"
              />
            </BaseButton>

            <BaseButton style_variant="filled" className={classes.loginButton} color_variant="blue">
              <BaseText
                size={15}
                fontWeight_variant={700}
                onClick={() => {
                  router.push('/signup');
                }}
                txtkey="global.button.signup"
              />
            </BaseButton>
          </Group> */}

          {showProfile ? <ProfileSection /> : <AuthButtons />}
        </Flex>
      </Box>
    </Container>
  );
}

export default Header;
