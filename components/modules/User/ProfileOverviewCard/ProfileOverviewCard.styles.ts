import { createStyles } from '@mantine/core';

export const createStyle = () => createStyles((theme) => ({
        container: {
            gap: '10px',
            background: theme.colors.white[1],
            padding: '15px',
            borderRadius: '16px',
            marginTop: '10px',
            margin: '10px',
            boxShadow: 'rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px',
        },
        commentBox: {
            padding: '4px 8px',
            margin: '10px',
            borderRadius: '8px',
            background: theme.colors.blue[1],
            boxShadow: 'rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px',
        },
    }));
