import { createStyles } from '@mantine/core';
import { typography } from '../../../../themes/Mantine/typography';
import { useStores } from '@/models';

export const createStyle = () => {
    const { i18nStore } = useStores();

    return createStyles((theme) => ({
        boxWrapperFifteen: {
            border: 'solid 2px white',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            position: 'absolute',
            bottom: '-5px',
            cursor: 'pointer',
            right: '20px ',
            // background: theme.colors.green
        },
        user_name: {
            // marginLeft: '30px',
            fontWeight: 'bolder',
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
        user_info: {
            marginLeft: '2px',
            marginTop: '18px',
            [theme.fn.smallerThan(('md'))]: {
            marginTop: '0px',
            },
        },
        user_email: {
            // fontSize
            fontWeight: 'bold',
            color: 'GrayText',
        },
        user_joining: {
            fontWeight: 'bold',
            color: 'GrayText',
            marginTop: '20px',
            gap: '5px',
        },
        user_follow: {
            gap: '15px',
            fontWeight: 'bold',
            color: 'GrayText',
            marginTop: '27px',
        },
        icon: {
            height: '18px',
            width: '18px',
        },

        cardContainer: {
            // marginTop: '35px',
            width: '430px',
            height: '375px',
            background: theme.colors.white,
            [theme.fn.smallerThan(('md'))]: {
                // display: 'none',
            width: '100%',
            },
        },

        links: {
            cursor: 'pointer',
            textDecoration: 'none',
        },
    }));
};
