import React from 'react';
import Image from 'next/image';
import { Button, Center, Flex, Group, Stack, useMantineTheme } from '@mantine/core';
import { IconFileImport, IconX } from '@tabler/icons-react';
import NoDataFound from '@/components/modules/NoDataFound/NoDataFound';
import CustomImagePlaceholder from '../CustomImagePlaceholder/CustomImagePlaceholder';

interface MediaWithCloseButtonProps {
  src: string;
  dataToRender: string;
  onClose: () => void;
}

const MediaWithCloseButton: React.FC<MediaWithCloseButtonProps> = ({
  src,
  dataToRender,
  onClose,
}) => {
  const theme = useMantineTheme();
  return (
    <div>
      {dataToRender && dataToRender === 'image' ? (
        <div style={{ position: 'relative' }}>
          {src ? (
            <>
              {' '}
              <Button
                onClick={onClose}
                style={{
                  position: 'absolute',
                  top: '5px',
                  right: '5px',
                  background: '#000000',
                  borderRadius: '60%',
                  padding: '10px',
                  cursor: 'pointer',
                }}
              >
                <IconX size={14} />
              </Button>
              <Flex justify={'center'}>
                {' '}
                <Image
                  src={src}
                  alt={'post-image'}
                  height={230}
                  priority
                  width={400}
                  //  fill
                  placeholder="blur"
                  blurDataURL="https://storage.googleapis.com/django_talk_healing_bucket/community/PrmoptusLogo.jpg?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=django-talk-healing%40shashanktestproject-401809.iam.gserviceaccount.com%2F20231228%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20231228T084022Z&X-Goog-Expires=300&X-Goog-SignedHeaders=host&X-Goog-Signature=31f820ddbfa3bdb3b9b1c050787d2096f21ce2e67c2403497f152a66737b53008b6e66e21f9654c1c3f89783777bac3de4a837ba62f998e7b69732333284f90c4c577affa6f492148ca6b60311de7dec157661914727a544d2dc8c741956df2ea799d05883e111520bf24db4542bea10f0b6072c47ab2b6d30e28f735daedee849b419f2106fdf558d8d503cbbb57f1f75157bce62211d73ea95fc777ebfb4b39de8700379f782e00690d91532c29d74758f55f2cdd7f041615a50c751389cf70d7df2e2be1f4def166b2b3d018fd26171cef517d40f905b601ddf67620328365dad774ee51ed8bc8c0dfa5e324afd8289667ce1360b6f2c6a4ad6747437eb7f"
                  style={{
                    borderRadius: '10px',
                    boxShadow: '0 0 6px 0 #000000',
                    objectFit: 'cover',
                    
                  }}
                />
              </Flex>
            </>
          ) : (
            <>
              <CustomImagePlaceholder />
            </>
          )}
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          <video
            src={src}
            height="100%"
            width="100%"
            autoPlay
            controls
            style={{ borderRadius: '8px', boxShadow: '0 0 8px 0 #000000' }}
          />
          {src ? (
            <Button
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                background: '#000000',
                borderRadius: '60%',
                padding: '10px',
                cursor: 'pointer',
              }}
            >
              <IconX size={14} />
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default MediaWithCloseButton;