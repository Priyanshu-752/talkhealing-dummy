import {
  Stack,
  TextInput,
  Radio,
  Flex,
  Divider,
  Button,
  useMantineTheme,
  Group,
  FileInput,
  LoadingOverlay,
} from '@mantine/core';
import { IconUser, IconLock, IconUpload } from '@tabler/icons-react';
import { observable } from 'mobx';
import { observer } from 'mobx-react-lite';

import React, { useState } from 'react';
import { useStores } from '@/models';
import { translate } from '@/i18n';
import { BaseText } from '@/components/elements/BaseText/BaseText';
import { BaseModal } from '@/components/elements/BaseModal/BaseModal';
import { showToast } from '@/components/talk/toast-message';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

interface CreateCommunityModal {
  onClose: () => void;
  opened: boolean;
  onCommunityCreated: () => void;
}
export const toggleInputBorder = (
  e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement, Element>,
  toggled: boolean
) => toggled ? (e.target.style.border = '2px solid black') : (e.target.style.border = '');

const CreateCommunityModal: React.FC<CreateCommunityModal> = ({
  onClose,
  opened,
  onCommunityCreated,
}) => {
  const theme = useMantineTheme();
  const { communityStore } = useStores();
  const [communityType, setCommunityType] = useState<string>('');
  const [communityImage, setCommunityImage] = useState<File | any>(null);
  const [communityName, setCommunityName] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const communityTypesData = [
    {
      id: 1,
      value: 'Public',
      label: () => (
        <Group spacing={2}>
          <BaseText fw={600} fz={16}>
            Public
          </BaseText>
          <IconUser size={18} />
          <BaseText fw={600} fz={12}>
            Anyone can view, post, and comment to this community
          </BaseText>
        </Group>
      ),
    },
    {
      id: 2,
      value: 'Private',
      label: () => (
        <Group spacing={2}>
          <BaseText fw={600} fz={16}>
            Private
          </BaseText>
          <IconLock size={16} />
          <BaseText fw={600} fz={11}>
            Only approved users can view and submit to this community
          </BaseText>
        </Group>
      ),
    },
  ];

  const resetStatesModal = () => {
    setCommunityType('');
    setCommunityImage(null);
    setCommunityName('');
  };

  const createCommunity = async () => {
    setLoading(true);
    const communityData = new FormData();
    communityData.append('community_img', communityImage);
    communityData.append('commmunity_type', communityType);
    communityData.append('community_name', communityName);
    try {
      const result = await communityStore.postCommunity(communityData);
      if (!result?.ok) throw result;
      showNotification({
        title: 'Success',
        message: 'Community created successfully!',
        color: 'green',
        icon: <IconCheck />,
      });
      showToast('Community created.', 'success');
      onClose();
      onCommunityCreated();
      resetStatesModal();
    } catch (error) {
      showNotification({
        title: 'Error',
        message: 'Failed to create community. Please try again.',
        color: 'red',
        icon: <IconX />,
      });
      showToast('Unable to create community. Please try again.', 'error');
      console.log('error while creating community', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal opened={opened} onClose={onClose} withCloseButton>
      <LoadingOverlay visible={loading} loaderProps={{ size: 'lg', color: 'green', variant: 'bars' }} />
      <Stack spacing="xs" p="xs">
        {/*community type*/}
        <Stack spacing={8}>
          <BaseText fw={600} size={25}>
            Community Type
          </BaseText>

          <Radio.Group
            value={communityType}
            onChange={setCommunityType}
            name="communityType"
            bg={theme.colors.gray[1]}
            style={{ borderRadius: '10px' }}
          >
            {communityTypesData.map((ct) => (
              <Flex align="center" p={5} key={ct.id}>
                <Radio value={ct.value} label={ct.label()} color="teal" size="xs" />
              </Flex>
            ))}
          </Radio.Group>
        </Stack>
        {/*community name*/}
        <TextInput
          placeholder="Community Name"
          id="Name"
          label="Name"
          max={200}
          value={communityName}
          withAsterisk
          onChange={(e) => {
            setCommunityName(e.target.value);
          }}
          onFocus={(e) => {
            toggleInputBorder(e, true);
          }}
          onBlur={(e) => {
            toggleInputBorder(e, false);
          }}
          styles={{
            label: { color: theme.colors.black[5], fontWeight: 600, fontSize: '25px' },
            input: { width: '300px', border: '0.5px solid black', paddingLeft: '10px', fontSize: '16px' },
          }}
        />
        {/*community image*/}
        <FileInput
          accept="image/*"
          value={communityImage}
          onChange={setCommunityImage}
          label="Image"
          styles={{
            label: { color: theme.colors.black[5], fontWeight: 600, fontSize: '25px' },
            input: { width: '300px', border: '1px solid black', paddingLeft: '10px' },
            icon: { color: theme.colors.black[4] },
          }}
          withAsterisk
          icon={<IconUpload size={18} />}
        />
      </Stack>

      {/* create button*/}
      <Flex justify="end">
        <Button
          variant="gradient"
          gradient={{ from: 'lime', to: 'teal', deg: 105 }}
          mt={10}
          onClick={createCommunity}
          disabled={!(communityType && communityName && communityImage)}
        >
          Create community
        </Button>
      </Flex>
    </BaseModal>
  );
};

export default observer(CreateCommunityModal);
