import React, { useEffect } from 'react';
import {
  Typography,
  Grid,
  IconButton,
  Slide,
  Paper,
  Box,
  List,
  Divider,
  GridProps,
  Button,
} from '@mui/material';
import makeStyles from '@mui/styles/makeStyles';
import SignalIcon from '@mui/icons-material/SignalCellular3Bar';
import Battery90Icon from '@mui/icons-material/Battery90';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import Default from '../../../config/default.json';
import { NotificationItem } from './NotificationItem';
import usePhoneTime from '../../phone/hooks/usePhoneTime';
import { NoNotificationText } from './NoNotificationText';
import {
  notifications,
  useNavbarUncollapsed,
  useUnreadNotificationIds,
  useUnreadNotifications,
} from '@os/new-notifications/state';
import { useRecoilValue } from 'recoil';
import { useApp } from '@os/apps/hooks/useApps';
import { UnreadNotificationBarProps } from '@typings/notifications';
import { useNotification } from '../useNotification';
import { BatteryFull, SignalMedium, Wifi } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import {cn} from "@utils/css";

const useStyles = makeStyles((theme) => ({
  // [CUSTOM]: iOS-style status bar - taller to sit around the dynamic island, transparent on the home screen
  root: {
    backgroundColor: theme.palette.background.default,
    height: '46px',
    width: '100%',
    flex: 'none',
    color: theme.palette.text.primary,
    zIndex: 99,
    paddingLeft: '34px',
    paddingRight: '28px',
    paddingTop: '4px',
    position: 'relative',
    transition: 'background-color .2s',
    '&:hover': {
      cursor: 'pointer',
    },
  },
  item: {
    margin: '0 6px',
  },
  text: {
    position: 'relative',
    lineHeight: '30px',
    fontSize: '15px',
    fontWeight: 600,
    letterSpacing: '0.01em',
    textTransform: 'none',
    color: 'inherit',
  },
  icon: {
    padding: '4px',
    color: theme.palette.text.primary,
  },
  drawer: {
    backgroundColor: theme.palette.background.default,
    width: '100%',
    position: 'absolute',
    top: '46px',
    zIndex: 98,
  },
  closeNotifBtn: {
    position: 'absolute',
    right: '8px',
    top: '8px',
  },
  notificationItem: {
    position: 'relative',
  },
  collapseBtn: {
    margin: '0 auto',
  },
}));

interface WrapperGridProps extends GridProps {
  tgtNoti?: UnreadNotificationBarProps;
  key: string | number;
}

const IconUnreadGrid: React.FC<WrapperGridProps> = ({ tgtNoti }) => {
  const notificationTgtApp = useApp(tgtNoti.appId);

  return (
    <Grid
      item
      key={tgtNoti.id}
      component={IconButton}
      sx={{
        color: 'text.primary',
        fontSize: 'small',
      }}
    >
      {notificationTgtApp.notificationIcon}
    </Grid>
  );
};

interface UnreadNotificationListItemProps {
  tgtNotiId: string;
  key: string | number;
}

const UnreadNotificationListItem: React.FC<UnreadNotificationListItemProps> = ({ tgtNotiId }) => {
  const notiContents = useRecoilValue(notifications(tgtNotiId));

  return <NotificationItem key={tgtNotiId} {...notiContents} />;
};

export const NotificationBar = () => {
  const classes = useStyles();
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const time = usePhoneTime();
  const [barCollapsed, setBarUncollapsed] = useNavbarUncollapsed();

  const unreadNotificationIds = useUnreadNotificationIds();

  const unreadNotifications = useUnreadNotifications();

  const { markAllAsRead } = useNotification();

  const handleClearNotis = async () => {
    setBarUncollapsed(false);
    await markAllAsRead();
  };

  useEffect(() => {
    if (unreadNotificationIds.length === 0) {
      setBarUncollapsed(false);
    }
  }, [unreadNotificationIds, setBarUncollapsed]);

  return (
    <>
      <div
        className={cn(classes.root, 'flex items-center justify-between flex-nowrap')}
        style={onHome && !barCollapsed ? { backgroundColor: 'transparent', color: '#fff' } : undefined}
        onClick={() => {
          setBarUncollapsed((curr) => !curr);
        }}
      >
        {/* [CUSTOM]: time on the left like iOS, status icons on the right, unread dot in between */}
        <div className="flex items-center" style={{ minWidth: 92 }}>
          {time && (
            <Typography className={classes.text} variant="button">
              {time}
            </Typography>
          )}
          {unreadNotificationIds.length > 0 && (
            <span
              style={{ marginLeft: 6, width: 7, height: 7, borderRadius: 4, background: '#ff453a', display: 'inline-block' }}
            />
          )}
        </div>
        <div className="flex items-center justify-end" style={{ gap: 5, minWidth: 92 }}>
          <SignalMedium size={17} strokeWidth={2.4} />
          <Wifi size={16} strokeWidth={2.4} />
          <BatteryFull size={22} strokeWidth={1.8} />
        </div>
      </div>
      <Slide direction="down" in={barCollapsed} mountOnEnter unmountOnExit>
        <Paper square className={classes.drawer}>
          <Box py={1}>
            {unreadNotificationIds?.length !== 0 && (
              <Box pl={2}>
                <Button color="primary" size="small" onClick={handleClearNotis}>
                  Clear all notification
                </Button>
              </Box>
            )}
            <List>
              <Divider />
              {unreadNotificationIds &&
                unreadNotificationIds
                  .filter((val, idx, self) => idx === self.findIndex((t: string) => t === val))
                  .map((notification, idx) => (
                    <UnreadNotificationListItem key={idx} tgtNotiId={notification} />
                  ))}
            </List>
          </Box>
          <Box display="flex" flexDirection="column">
            {!unreadNotificationIds.length && <NoNotificationText />}
            <IconButton
              className={classes.collapseBtn}
              size="small"
              onClick={() => setBarUncollapsed(false)}
            >
              <ArrowDropUpIcon />
            </IconButton>
          </Box>
        </Paper>
      </Slide>
    </>
  );
};
