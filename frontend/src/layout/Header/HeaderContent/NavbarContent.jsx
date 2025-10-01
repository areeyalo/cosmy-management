import {
  AppBar,
  Box,
  Button,
  ButtonBase,
  Divider,
  Drawer,
  Fab,
  FormGroup,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  styled,
  Link,
  Tooltip,
  Modal,
  Card,
  CardActionArea,
  CardContent
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import PaletteIcon from "@mui/icons-material/Palette";
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import React, { useEffect, useState } from "react";
import { tokens } from "../../../theme";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import Avatar from "../../../components/@extends/Avatar";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { Outlet, useNavigate } from "react-router-dom";
import authendService from "../../../services/AuthenService";
import PaidIcon from '@mui/icons-material/Paid';
import StoreIcon from '@mui/icons-material/Store';
import PermContactCalendarIcon from '@mui/icons-material/PermContactCalendar';
import logoPath from '../../../assets/images/logos/logo.png'
import DashboardIcon from '@mui/icons-material/Dashboard';
import DiscountIcon from '@mui/icons-material/Discount';
import InventoryIcon from '@mui/icons-material/Inventory';
import PageService from "../../../services/PageService";
import CheckroomIcon from '@mui/icons-material/Checkroom';
import AlertService from "../../../services/AlertService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import RequestPageIcon from '@mui/icons-material/RequestPage';
import TaskIcon from '@mui/icons-material/Task';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import SummarizeIcon from '@mui/icons-material/Summarize';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import LoyaltyIcon from '@mui/icons-material/Loyalty';
import PublishedWithChangesIcon from '@mui/icons-material/PublishedWithChanges';
import TimelineIcon from '@mui/icons-material/Timeline';
import DrawIcon from '@mui/icons-material/Draw';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import RoomPreferencesIcon from '@mui/icons-material/RoomPreferences';

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  borderRadius: "15px",
  boxShadow: 24,
  p: 4,
};

const NavbarContent = (props) => {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [open, setOpen] = React.useState(false);
  const [linkname, setLinkname] = useState("");
  const [menuData, setMenuData] = useState("");
  const dispatch = useDispatch();
  const [listRole, setListRole] = useState(JSON.parse(localStorage.getItem("twcRoleList")));
  const [open1, setOpen1] = useState(false);
  const handleClose1 = () => setOpen1(false);
  const handleOpen1 = () => setOpen1(true);
  const drawerWidth = 240;

  useEffect(() => {
    setLinkname(window.location.pathname);
    setUsername(localStorage.getItem("nameTh"));
    setRole(localStorage.getItem("role"));
  })

  useEffect(() => {
    setRole(localStorage.getItem("role"));
    let role = localStorage.getItem("role");

    if (role) {
      getPageByRoleName(role);
    }
  }, []);

  const getPageByRoleName = async (role) => {  // Corrected typo here
    dispatch(showLoading());
    let result = await PageService.getPageByRoleName(role).catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    if (result) {
      setMenuData(result);
    }
    dispatch(unLoading());
  };

  const handleDrawerOpen = () => {
    setOpen(true);
  };
  const handleDrawerClose = () => {
    setOpen(false);
  };

  //Setting Park
  const [anchorEl, setAnchorEl] = React.useState(null);
  const isOpen = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const iconMap = {
    PersonIcon: <PersonIcon />,
    PaidIcon: <PaidIcon />,
    PaletteIcon: <PaletteIcon />,
    StoreIcon: <StoreIcon />,
    PermContactCalendarIcon: <PermContactCalendarIcon />,
    InventoryIcon: <InventoryIcon />,
    DiscountIcon: <DiscountIcon />,
    CheckroomIcon: <CheckroomIcon />,
    RequestPageIcon: <RequestPageIcon />,
    TaskIcon: <TaskIcon />,
    ColorLensIcon: <ColorLensIcon />,
    SummarizeIcon: <SummarizeIcon />,
    PrintIcon: <PrintIcon />,
    FileDownloadIcon : <FileDownloadIcon/>,
    AddPhotoAlternateIcon: <AddPhotoAlternateIcon />,
    TimelineIcon: <TimelineIcon />,
    PublishedWithChangesIcon: <PublishedWithChangesIcon />,
    DrawIcon: <DrawIcon />,
    RoomPreferencesIcon: <RoomPreferencesIcon />
  };

  const menuList = [
    {
      name: "Profile",
      link: "/profile",
      icon: <PersonIcon />,
    },
    {
      name: "Dashboard",
      link: "/dashboard",
      icon: <DashboardIcon />,
    },
  ];

  const menusettinglist = [
    {
      name: "Manage Users",
      link: "/setting/users",
      icon: <PersonIcon />,
    },
  ];

  const menusSettingProduct = [
    {
      name: "Product Desc.",
      link: "/setting/products",
      icon: <LoyaltyIcon />,
    },
    {
      name: "Product Image.",
      link: "/setting/productImage",
      icon: <AddPhotoAlternateIcon />,
    },
    {
      name: "Discount Rate",
      link: "/setting/discount",
      icon: <PaidIcon />,
    },
    {
      name: "Color HEX",
      link: "/setting/colorHex",
      icon: <PaletteIcon />,
    },
    {
      name: "Product Color",
      link: "/setting/color",
      icon: <DrawIcon />,
    },
  ];

  const menusettingCompany = [
    {
      name: "Company",
      link: "/company/companys",
      icon: <StoreIcon />,
    }, {
      name: "Customer",
      link: "/company/customer",
      icon: <PersonIcon />,
    }, {
      name: "Contract",
      link: "/company/contract",
      icon: <PermContactCalendarIcon />,
    },
  ];

  const menuManageOrder = [
    {
      name: "Quantity Check",
      link: "/product-quantity-check",
      icon: <InventoryIcon />,
    },
    {
      name: "Calculate DiscountRate",
      link: "/calculate-discount-rate",
      icon: <DiscountIcon />,
    },
    {
      name: "Track Status",
      link: "/trackstatus",
      icon: <TimelineIcon />
    },
    {
      name: "Print PackingList",
      link: "/printpackinglist",
      icon: <PrintIcon />
    },
      {
      name: "ExportExcel",
      link: "/exportexcel",
      icon: <FileDownloadIcon />
    },
    {
      name: "Update Bill",
      link: "/docflow",
      icon: <PublishedWithChangesIcon />
    },
  ]

  const menusettingBusiness = [
    {
      name: "Manage Busibess",
      link: "/setting/business",
      icon: <RoomPreferencesIcon />
    }
  ];

  const DrawerHeader = styled("div")(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    padding: theme.spacing(0, 1),
    // necessary for content to be below app bar
    ...theme.mixins.toolbar,
    justifyContent: "flex-end",
  }));

  const handleLogout = () => {
    authendService.removeUserDetail();
    window.location.href = "/";
  };
  function ScrollTop(props) {
    const { children, window } = props;
    // Note that you normally won't need to set the window ref as useScrollTrigger
    // will default to window.
    // This is only being set here because the demo is in an iframe.
    const trigger = useScrollTrigger({
      target: window ? window() : undefined,
      disableHysteresis: true,
      threshold: 100,
    });

    const handleClick = (event) => {
      const anchor = (event.target.ownerDocument || document).querySelector(
        "#back-to-top-anchor"
      );

      if (anchor) {
        anchor.scrollIntoView({
          block: "center",
        });
      }
    };
  }

  const handleSelectRole = (roleId, roleName) => {
    localStorage.setItem("role", roleName);
    localStorage.setItem("roleId", roleId);
    window.location.reload();
    getPageByRoleName(roleName);
  }

  return (
    <Box sx={{ flexGrow: 3, mt: -1, ml: -1, width: "102%", boxShadow: 0 }}>
      <AppBar position="static" sx={{ boxShadow: 2, borderRadius: "0px" }}>
        <Toolbar sx={{ backgroundColor: "white" }}>
          <IconButton
            size="large"
            edge="start"
            color="primary.main"
            aria-label="menu"
            onClick={handleDrawerOpen}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Link href="/main">
            <img
              src={logoPath}
              style={{ height: "45px", marginTop: "5px" }}
              alt="Cosmy Management"
            ></img>
          </Link>
          <Box sx={{ flexGrow: 1 }} />
          {/* <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, fontWeight: 400, color:"primary.main" }}
          >
            Cosmy Management
          </Typography> */}
          {/* <Typography variant="subtitle2">สวัสดี {username}</Typography> */}

          {/* Setting Part */}
          {listRole.length > 1 && (
            <Tooltip title='Switch Roles'>
              <IconButton
                size="large"
                edge="start"
                color="primary.main"
                aria-label="menu"
                onClick={handleOpen1}
                sx={{ mr: 2 }}
              >
                <ManageAccountsIcon />
              </IconButton>
            </Tooltip>
          )}
          <ButtonBase onClick={handleClick}>
            <Typography
              variant="subtitle1"
              sx={{ mr: "10px", textTransform: "capitalize", color: "primary.main" }}
            >
              สวัสดี {username}
              <br></br>
              <Typography sx={{ color: "#8b8a8a", fontSize: "12px", fontWeight: "50", textTransform: "uppercase" }}>
                {localStorage.getItem("role")}
              </Typography>
            </Typography>

            <Avatar size="sm"></Avatar>
          </ButtonBase>

          <Menu
            anchorEl={anchorEl}
            open={isOpen}
            onClose={handleClose}
            id="positioned-demo-menu"
            aria-labelledby="positioned-demo-button"
            placement="bottom-end"
          >
            <MenuItem>
              <FormGroup>
                {/* <Button>Profile</Button> */}
                <Button onClick={handleLogout}>Log Out</Button>
              </FormGroup>
            </MenuItem>
          </Menu>
          {/* End: Setting Part    */}
        </Toolbar>

        {/* Scroll To Top */}
        <ScrollTop {...props}>
          <Fab size="small" aria-label="scroll back to top">
            <KeyboardArrowUpIcon />
          </Fab>
        </ScrollTop>

        {/* End: Scroll to Top */}
      </AppBar>

      {/* sidebar */}
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
        variant="persistent"
        anchor="left"
        open={open}
      >
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {tokens.direction === "ltr" ? (
              <ChevronLeftIcon />
            ) : (
              <ChevronRightIcon />
            )}
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List>
          {Array.isArray(menuData) && menuData.length > 0 ? (
            menuData.map((menu, index) => (
              <>
                <Typography
                  variant="subtitle"
                  sx={{
                    paddingLeft: "1rem",
                    marginTop: "1rem",
                    fontSize: "14px",
                    color: "primary.main",
                  }}
                >
                  {menu.menuGroupName}
                </Typography>
                {menu.pageGroup && Array.isArray(menu.pageGroup) && menu.pageGroup
                  .sort((a, b) => a.lineNo - b.lineNo)
                  .map((page, pageIndex) => (
                    <ListItem key={page.lineNo} disablePadding sx={{ "&:hover": { color: "primary.main" } }}>
                      <ListItemButton
                        href={page.pagePath}
                        sx={{
                          backgroundColor: linkname === page.pagePath ? "primary.main" : "white",
                          color: linkname === page.pagePath ? "white" : "",
                          "&:hover": { color: "primary.main" },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            color: linkname === page.pagePath ? "white" : "primary.main",
                            "&:hover": { color: "primary.main" },
                          }}
                        >
                          {iconMap[page.cssIcon] || null}
                        </ListItemIcon>
                        <ListItemText primary={page.pageName} primaryTypographyProps={{ fontSize: "11px" }} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                <Divider />
                <br></br>
              </>
            ))
          ) : (
            <Typography variant="body2" color="textSecondary">No menu items available.</Typography>
          )}
        </List>
      </Drawer>
      <Box
        sx={{
          minHeight: "300px",
          maxHeight: "300px",
          background: "#f5f5f5",
          position: "absolute",
          width: "100%",
        }}
      >
        <Outlet />
      </Box>
      <Modal
        open={open1}
        onClose={handleClose1}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            ...modalStyle,
            width: 600,
            maxHeight: '80vh',
            overflowY: 'auto',
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            sx={{ mb: 3, fontWeight: 'bold', color: '#003F51' }}
          >
            เปลี่ยนสิทธิ์ผู้ใช้งาน
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 2,
            }}
          >
            {listRole.map((roles, idx) => (
              <Card key={idx} sx={{ boxShadow: 3, borderRadius: 2 }}>
                <CardActionArea onClick={() => handleSelectRole(roles.role.roleId, roles.role.roleName)}>
                  <CardContent>
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{ fontWeight: 'bold', color: '#003F51', textAlign: 'center' }}
                    >
                      {roles.role.roleName}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default NavbarContent;
