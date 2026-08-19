/* eslint-disable import/extensions */
import { createStyles } from '@mantine/core';
import { useStores } from '@/models';

export const createStyle = () => {
    const { i18nStore } = useStores();
    return createStyles((theme) => ({
        postImage: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
        },
        commentSection: {
             marginTop: '20px',
             margin: '20px',
             [theme.fn.smallerThan(('md'))]: {
                margin: '10px',
            },
        },
        forumIcons: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            background: theme.colors.gray[9],
            borderRadius: '64px',
            width: '83px',
            height: '32px',
            '&:hover': {
                background: theme.colors.gray[1],
                cursor: 'pointer',
            },
            [theme.fn.smallerThan(('xs'))]: {
                width: '63px',
                height: '25px',
            },
        },
        imageIcon: {
             display: 'flex',
             flexDirection: 'column',
        },
        imageUrl: {
            flexDirection: 'row',
            [theme.fn.smallerThan(('md'))]: {
                display: 'flex',
                flexDirection: 'column',
                fontSize: '10px',
            },
        },
        userInfo: {
            flex: '1',
        },
        fileText: {
            gap: '20px',
            [theme.fn.smallerThan(('md'))]: {
                gap: '0',
            },
        },
        emoji: {
            [theme.fn.smallerThan(('md'))]: {
                width: '100px',
                marginLeft: '30px',
            },

        },
        shareIcons: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            background: theme.colors.gray[9],
            borderRadius: '64px',
            width: '50px',
            height: '32px',
            '&:hover': {
                background: theme.colors.gray[1],
                cursor: 'pointer',
            },
            [theme.fn.smallerThan(('xs'))]: {
                // width: '60px',
                height: '25px',
            },
        },
        likes: {
            marginTop: '15px',
            [theme.fn.smallerThan(('md'))]: {
                gap: '8px',
                // marginTop: '-30px',
            },
        },
        follow: {
            [theme.fn.smallerThan(('md'))]: {
                marginTop: '45px',
            },
        },
        content: {
            fontWeight: 'bold',
            fontSize: '15px',
            marginLeft: '10px',
        },
        communityName: {
            marginLeft: '10px',
        },
    }));
};
