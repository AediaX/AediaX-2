import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography,  Card, CardContent, IconButton, Container } from '@mui/material';
import { ArrowBack as BackIcon, } from '@mui/icons-material';
import styles from './styles/about.module.css';
import logo from '../assets/logo.png';

const About = () => {
  const navigate = useNavigate();

  return (
    <Box className={styles.container}>
      {/* AppBar */}
      <AppBar position="fixed" className={styles.appBar}>
        <Toolbar className={styles.toolbar}>
          <IconButton edge="start" color="inherit" onClick={() => navigate(-1)}>
            <BackIcon />
          </IconButton>
          <Box className={styles.logoBox}>
            <img src={logo} alt="AediaX Logo" className={styles.logo} />
            <Typography variant="h6" className={styles.title}>
              AediaX
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box className={styles.heroSection}>
        <Container>
          <Typography variant="h3" className={styles.heroTitle}>
            About AediaX Tech Private Limited
          </Typography>
          <Typography className={styles.heroSubtitle}>
            MCA Registered Private Limited Company. Transforming business visions into intelligent digital solutions through AI and cutting-edge technology.
          </Typography>
        </Container>
      </Box>

      {/* Vision & Mission */}
      <Container className={styles.section}>
        <Typography variant="h4" className={styles.sectionTitle}>Our Vision & Mission</Typography>
        <Typography className={styles.sectionText}>
          AediaX Tech Private Limited is committed to revolutionizing the digital landscape through innovative AI-powered solutions. 
          Our vision is to become a leading force in software development, recognized for technical excellence and transformative impact. 
          We specialize in building custom applications leveraging AI, ML, and modern web technologies. Our mission is to deliver scalable, secure, and high-performance software solutions that drive growth and efficiency.
        </Typography>
      </Container>

      {/* Why Choose AediaX */}
      <Container className={styles.section}>
        <Typography variant="h4" className={styles.sectionTitle}>Why Industry Leaders Choose AediaX</Typography>
        <Box className={styles.cardsWrapper}>
          {[
            { title: 'AI Innovation', text: 'Cutting-edge AI solutions that redefine industries.' },
            { title: 'Full-Stack Dev', text: 'End-to-end development from concept to launch.' },
            { title: 'Secure Systems', text: 'Enterprise-grade protection for peace of mind.' },
            { title: 'High Performance', text: 'Optimized architectures built to scale fast.' },
            { title: 'User Experience', text: 'Beautifully intuitive and human-centered designs.' },
            { title: 'Business Growth', text: 'We align tech with your business success.' },
            { title: 'Dedicated Support', text: 'Round-the-clock support you can count on.' },
            { title: 'Proven Results', text: 'Trusted by businesses for tangible outcomes.' },
          ].map((item, index) => (
            <Card className={styles.featureCard} key={index}>
              <CardContent>
                <Typography variant="h6" gutterBottom>{item.title}</Typography>
                <Typography>{item.text}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>

      {/* Our Story */}
      <Container className={styles.section}>
        <Typography variant="h4" className={styles.sectionTitle}>Our Story</Typography>
        <Typography className={styles.sectionText}>
          AediaX Tech Private Limited was born from a vision to blend AI with bold ideas, creating technology that anticipates problems.
          We started as a small team of innovators in India. Today, we partner with organizations worldwide, bringing AI-driven innovation, scalable software, and modern design to the heart of enterprises.
        </Typography>
      </Container>

      {/* Contact */}
      <Container className={styles.section}>
        <Typography variant="h4" className={styles.sectionTitle}>Contact & Office Locations</Typography>
        <Box className={styles.contactWrapper}>
          <Box className={styles.contactBox}>
            <Typography variant="h6">Bhubaneswar Office</Typography>
            <Typography>Pandakudia, Shampur, Ghatikia, Bhubaneswar, Khorda – 751003, Odisha, India</Typography>
            <Typography>+91 78549 98757 | info@aediax.com</Typography>
          </Box>
          <Box className={styles.contactBox}>
            <Typography variant="h6">Baripada Office</Typography>
            <Typography>1, 117, Pushpalata Bhuyan, Betnoti Badasahi Road, Belapal, Mayurbhanj, Odisha – 757026</Typography>
            <Typography>+91 80186 74930</Typography>
          </Box>
        </Box>
      </Container>

      <Box className={styles.footer}>
        <Typography variant="body2" align="center">
          © {new Date().getFullYear()} AediaX. All Rights Reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default About;
