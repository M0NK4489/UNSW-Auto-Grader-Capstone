import { Box, Typography } from "@mui/material";
import { styled } from "@mui/material";
import pattern from './images/unsw_pattern.png'

const FooterBase = styled(Box)({
  backgroundColor: '#ffdc03',
  width: '100%',
  height: '30px',
  display: 'flex',
  justifyContent: 'space-between',
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  overflow: 'hidden',
  marginTop: 'auto', //ensures footer stays at bottom
  zIndex: '1',
  position: 'fixed',
  bottom: '0'
})

const Footer = () => {
  return (
    <FooterBase>
      <Box
        component="img"
        src={pattern}
        alt="Pattern"
        sx={{
          height: '150px',
          width: 'auto',
          objectFit: 'contain',
          transform: 'rotate(180deg)'
        }}
      />
      {/* Centered Footer Text */}
      <Typography
        sx={{
          color: 'black',
          fontSize: '0.6rem',
          textAlign: 'center',
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        © 2024 CompRats
      </Typography>
    </FooterBase>
  )
}
export default Footer;