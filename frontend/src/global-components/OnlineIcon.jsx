
import { styled } from '@mui/material/styles';
import Badge from '@mui/material/Badge';

const OnlineIcon = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#44b700',
    color: '#44b700',
    boxShadow: `0 0 0 2px ${theme.palette.primary.main}`,
    transform: 'translate(25%, 25%)',
    '&::after': {
      position: 'absolute',
      transform: 'translate(25%, 25%)',
      top: -1,
      left: -1,
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      border: '1px solid currentColor',
      animation: 'ripple 2.2s infinite ease-in-out',
      content: '""',
    },
  },
  '@keyframes ripple': {
    '0%': {
      transform: 'scale(.8)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale(1.8)',
      opacity: 0,
    },
  },
}));

export default OnlineIcon;