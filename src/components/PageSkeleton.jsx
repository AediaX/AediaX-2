import React from 'react';
import { Box, Skeleton, Container, Card, } from '@mui/material';

const PageSkeletonFlex = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {/* Header Skeleton */}
      <Box display="flex" alignItems="center" mb={4}>
        <Skeleton variant="circular" width={50} height={50} />
        <Box ml={2}>
          <Skeleton variant="text" width={180} height={30} />
          <Skeleton variant="text" width={120} height={20} />
        </Box>
      </Box>

      {/* Welcome / title */}
      <Box mb={4}>
        <Skeleton variant="text" width="60%" height={35} />
        <Skeleton variant="text" width="40%" height={25} />
      </Box>

      {/* Stats Cards */}
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2} mb={4}>
        {[1, 2, 3].map((item) => (
          <Card key={item} sx={{ flex: 1, p: 2 }}>
            <Skeleton variant="text" width="40%" height={20} />
            <Skeleton variant="text" width="60%" height={35} />
            <Skeleton variant="rounded" width="80%" height={15} sx={{ mt: 1 }} />
            <Skeleton variant="rounded" width="50%" height={15} sx={{ mt: 0.5 }} />
          </Card>
        ))}
      </Box>

      {/* Table Skeleton */}
      <Box mb={4}>
        {/* Table Header */}
        <Skeleton variant="rectangular" width="100%" height={40} sx={{ mb: 1, borderRadius: 1 }} />
        {[...Array(5)].map((_, i) => (
          <Box key={i} display="flex" alignItems="center" mb={1} gap={1}>
            <Skeleton variant="circular" width={40} height={40} />
            <Skeleton variant="text" width="20%" height={25} />
            <Skeleton variant="text" width="20%" height={25} />
            <Skeleton variant="text" width="15%" height={25} />
            <Skeleton variant="rectangular" width="10%" height={25} sx={{ borderRadius: 1 }} />
          </Box>
        ))}
      </Box>

      {/* Quick Action Buttons */}
      <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
        {[1, 2].map((item) => (
          <Skeleton key={item} variant="rounded" width="100%" height={50} />
        ))}
      </Box>
    </Container>
  );
};

export default PageSkeletonFlex;
