/* eslint-disable import/extensions */
import { createStyles } from '@mantine/core';
import { useStores } from '@/models';

export const createStyle = () => {
    const { i18nStore } = useStores();

    return createStyles((theme) => ({
        cardContainer: {
            width: '430px',
            height: '500px',
            background: theme.colors.white,
            [theme.fn.smallerThan('sm')]: {
                width: '100%',
                marginBottom: '10px',
            },
        },


    }));
};
