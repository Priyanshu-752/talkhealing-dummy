import { Box, Button, Container, Group, Badge } from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import { useState } from 'react';
import { createStyle } from './Mobiletopics.styles';

interface MobiletopicsProps {
  topicsData: Array<String>;
}

export default function Mobiletopics({ topicsData }: MobiletopicsProps) {
  const useStyles = createStyle();
  const { classes } = useStyles();
  const [selectedDiseases, setSelectedDiseases] = useState<Array<String>>([]);

  const handleSelectedDiseases = (disease: String) => {
    if (selectedDiseases.includes(disease)) {
      setSelectedDiseases((prevState) => prevState.filter((item) => item !== disease));
    } else {
      setSelectedDiseases((prevState) => [...prevState, disease]);
    }
  };

  const removeSelectedDisease = (disease: String) => {
    setSelectedDiseases((prevState) => prevState.filter((item) => item !== disease));
  };

  return (
    <Container className={classes.container}>
      <Box>
        <Carousel
          sx={{ maxWidth: 520 }}
          mx="auto"
          height={40}
          slideSize="33.33%"
          slideGap="sm"
          align="start"
          styles={{
            control: {
              '&[data-inactive]': {
                opacity: 0,
                cursor: 'default',
              },
            },
          }}
        >
          {topicsData.map((topic, index) => (
            <Carousel.Slide key={index}>
              <Button
                variant={selectedDiseases.includes(topic) ? 'filled' : 'default'}
                color={selectedDiseases.includes(topic) ? 'blue' : 'gray'}
                className={classes.btn}
                onClick={() => handleSelectedDiseases(topic)}
              >
                {topic}
              </Button>
            </Carousel.Slide>
          ))}
        </Carousel>
        <Group mt="md">
          {selectedDiseases.map((disease, index) => (
            <Badge
              key={index}
              color="lime"
              variant="filled"
              rightSection={
                <Button 
                  color="blue"
                  compact
                  variant="subtle"
                  onClick={() => removeSelectedDisease(disease)}
                >
                  x
                </Button>
              }
              styles={{ 
                rightSection: { marginLeft: 5 } 
              }}
            >
              {disease}
            </Badge>
          ))}
        </Group>
      </Box>
    </Container>
  );
}
