import { createStyles } from '@mantine/core';

export const createStyle = () => createStyles((theme) => ({
    searchInputContainer: {
        minheight: '70px',
        padding: '16px',
        margin: '1px',
        borderRadius: '16px',
        background: theme.colors.white[0],
        boxShadow: 'rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px',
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
}));
