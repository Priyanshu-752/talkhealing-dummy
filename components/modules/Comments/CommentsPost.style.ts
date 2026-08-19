import { createStyles } from '@mantine/core';

export const createStyle = () => createStyles((theme) => ({

    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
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
        // [theme.fn.smallerThan(('md'))]: {
        //     background: theme.colors.cyan[5],
        //     padding: '5px 12px',
        //     borderRadius: '22px',
        // },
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
            // background: theme.colors.cyan[5],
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
        width: '700px',
        height: 'auto',
        borderRadius: '16px',
        background: theme.colors.white[0],
        boxShadow: 'rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px',
        padding: '35px',
        [theme.fn.smallerThan(('md'))]: {
            padding: '16px',
            width: '100%',
        },
    },
    forumIcons: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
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
    content: {
        fontWeight: 'bold',
        fontSize: '15px',
        // marginTop: '20px',
    },
    likes: {
        marginTop: '15px',
        [theme.fn.smallerThan(('md'))]: {
            gap: '8px',
            // marginTop: '-30px',
        },
    },
    contentBox: {
        display: 'flex',
        // marginLeft: '-30px',
        gap: '10px',
        [theme.fn.smallerThan(('md'))]: {
            flexDirection: 'column',
            justifyContent: 'center',

        },
    },
    userInfo: {
        flex: '1',
    },
    icons: {
        // Styles for the icons section
        display: 'flex',
        alignItems: 'center',
    },
    // heroImg: {
    //     [theme.fn.smallerThan(('md'))]: {
    //         width: '10px',
    //         height: '10px',
    //         marginTop: '-45px',
    //     },
    // },

}));
export default createStyle;
