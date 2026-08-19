/* eslint-disable import/extensions */
import { createStyles } from '@mantine/core';
import { useStores } from '@/models';

export const createStyle = () => {
    const { i18nStore } = useStores();
    return createStyles((theme) => ({
        Button: {
            [theme.fn.smallerThan('md')]: {
                width: '20px',
            },

        },
    }));
};
