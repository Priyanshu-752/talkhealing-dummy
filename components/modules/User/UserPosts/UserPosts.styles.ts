import { createStyles } from '@mantine/core';

export const createStyle = () => createStyles((theme) => ({
        container: {
            gap: '10px',
            background: theme.colors.white[1],
            padding: '15px',
            '&:hover': {
                border: '1px solid grey',
                cursor: 'pointer',
            },
        },
        search: {
            width: '85%',
            [theme.fn.smallerThan(('md'))]: {
                marginTop: '100px',
                width: '100%',

            },
        },
        post: {
            padding: '10px 24px',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            borderRadius: '11px',
            background: theme.colors.green[0],
            color: theme.colors.white[0],
            '&:hover': {
                background: theme.colors.cyan[8],
            },
        },
        badges: {
            padding: '10px 24px',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            borderRadius: '11px',
            background: theme.colors.white,
            color: theme.colors.black[3],
            '&:hover': {
                background: theme.colors.gray[1],
            },
            [theme.fn.smallerThan(('md'))]: {
                padding: '5px 12px',
                borderRadius: '22px',
            },
        },
        postImage: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
        },
        card: {
            cursor: 'pointer',
            width: '98%',
            height: 'auto',
            borderRadius: '16px',
            boxShadow: 'rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px',
            background: theme.colors.white[0],
            padding: '35px',
            margin: '10px',
            [theme.fn.smallerThan(('md'))]: {
                padding: '16px',
                width: '100%',
                marginLeft: '0',
            },
        },
        forumIcons: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: theme.colors.gray[9],
            borderRadius: '64px',
            width: '83px',
            height: '32px',
            '&:hover': {
                background: theme.colors.gray[1],
                cursor: 'pointer',
            },
            [theme.fn.smallerThan(('xs'))]: {
                width: '60px',
                height: '22px',
                gap: '2px',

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
        },
        likeGroup: {
            [theme.fn.smallerThan(('md'))]: {
                marginTop: '-52px',
            },
        },
        follow: {
            [theme.fn.smallerThan(('md'))]: {
                marginTop: '30px',
            },
        },
        contentBox: {
            display: 'flex',
            gap: '30px',
            [theme.fn.smallerThan(('md'))]: {
                flexDirection: 'column',
                justifyContent: 'center',

            },
        },
        userInfo: {
            flex: '1',
        },
        icons: {
            display: 'flex',
            alignItems: 'center',
        },
        content: {
            fontWeight: 'bold',
            fontSize: '15px',
        },
    }));
