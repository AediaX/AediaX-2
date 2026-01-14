import React from 'react';
import Layout from './Layout';
import { Box, Card, CardContent, CardActions, Typography, Button } from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import styles from './styles/home.module.css';

const Home = () => {
  const projects = [
    {
      title: 'Segno Graphy',
      description: 'A modern analytics dashboard for creative agencies to track their projects and KPIs.',
    },
    {
      title: 'E-commerce Platform',
      description: 'A full-stack e-commerce platform with AI recommendations and payment integrations.',
    },
    {
      title: 'AI Management System',
      description: 'An intelligent system to automate business management across multiple domains.',
    },
    {
      title: 'Project X',
      description: 'A futuristic idea platform for startups and innovators to experiment and grow.',
    }
  ];

  return (
    <Layout>
      <Box className={styles.heroSection}>
        <Typography variant="h4" className={styles.heroTitle}>
          Welcome to AediaX Projects
        </Typography>
        <Typography variant="subtitle1" className={styles.heroSubtitle}>
          Explore our innovative solutions and digital products
        </Typography>
      </Box>

      <Box className={styles.cardsContainer}>
        {projects.map((project, index) => (
          <Card key={index} className={styles.projectCard} elevation={4}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {project.title}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {project.description}
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                size="small"
                endIcon={<ArrowForward />}
                onClick={() => alert(`Navigate to ${project.title}`)}
              >
                Explore
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>
    </Layout>
  );
};

export default Home;
