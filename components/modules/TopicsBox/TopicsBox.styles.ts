import { createStyles } from '@mantine/core';

export const createStyle = () => createStyles((theme) => ({
    container: {
        background: theme.colors.grape[0],

    },
    topicsLayout: {
        width: '320px',
        marginLeft: '0px',
        height: '100%',
        margin: 'none',
        borderRadius: '16px',
        background: theme.colors.white[0],
        boxShadow: 'rgba(0, 0, 0, 0.08) 0px 4px 12px',
        padding: '24px',
        '&:hover': {
            cursor: 'pointer',
        },
    },
    topicsText: {
        padding: '10px',
        '&:hover': {
            background: theme.colors.gray[0],
            // padding: '5px',
            borderRadius: '11px',
        },
    },

}));
