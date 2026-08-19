import { Group, Stack, useMantineTheme } from '@mantine/core';
import React from 'react';

const CustomImagePlaceholder = () => {
    const theme = useMantineTheme();
  return (
    <Stack align="center" bg={theme.colors.gray[1]} spacing={0} p={5}>
      {' '}
      <h2>Upload your media here.. </h2>
      <Group>
        {' '}
        <img
          src="https://t3.ftcdn.net/jpg/02/48/42/64/360_F_248426448_NVKLywWqArG2ADUxDq6QprtIzsF82dMF.jpg"
          alt="upload-image"
          width={200}
          style={{ borderRadius: '5px', border: `1px solid ${theme.colors.gray[4]}` }}
        />{' '}
      </Group>
    </Stack>
  );
};

export default CustomImagePlaceholder;
