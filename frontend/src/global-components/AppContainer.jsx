import { Box } from "@mui/material";
import { styled } from "@mui/material";

const AppContainer = styled(({ noValidate, ...props }) => (
  <Box {...props} />
))({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
});

export default AppContainer;