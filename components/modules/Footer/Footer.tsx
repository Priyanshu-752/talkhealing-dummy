/* eslint-disable import/extensions */
import { Container, Group, Anchor, Image } from '@mantine/core';
// import { MantineLogo } from '@mantinex/mantine-logo';
import Link from 'next/link';
import classes from './Footer.module.css';
import { Images } from '@/public';

const links = [
  { link: '#', label: 'About' },
  { link: '#', label: 'Privacy' },
  { link: '#', label: 'Blog' },
];

export function Footer() {
  const items = links.map((link) => (
    <Anchor<'a'>
      c="dimmed"
      key={link.label}
      href={link.link}
      onClick={(event) => event.preventDefault()}
      size="sm"
    >
      {link.label}
    </Anchor>
  ));

  return (
    <div className={classes.footer}>
      <Container className={classes.inner}>
      <Link href="/">
            <Image src={Images.talkhealingLogo} width="134.008px" height="24px" />
      </Link>
        <Group className={classes.links}>{items}</Group>
      </Container>
    </div>
  );
}
