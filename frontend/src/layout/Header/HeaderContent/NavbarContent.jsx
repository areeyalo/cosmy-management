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
  Link
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import PaletteIcon from "@mui/icons-material/Palette";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import React, { useEffect, useState } from "react";
import { tokens } from "../../../theme";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import Avatar from "../../../components/@extends/Avatar";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { Outlet } from "react-router-dom";
import authendService from "../../../services/AuthenService";
import PaidIcon from '@mui/icons-material/Paid';
import StoreIcon from '@mui/icons-material/Store';
import PermContactCalendarIcon from '@mui/icons-material/PermContactCalendar';
import logoPath from '../../../assets/images/logos/logo.png'
import DashboardIcon from '@mui/icons-material/Dashboard';
import DiscountIcon from '@mui/icons-material/Discount';
import InventoryIcon from '@mui/icons-material/Inventory';
const NavbarContent = (props) => {
  const [username, setUsername] = useState("");
  const [open, setOpen] = React.useState(false);
  const [linkname, setLinkname] = useState("");

  const drawerWidth = 240;
  useEffect(() => {
    setLinkname(window.location.pathname);
    console.log(window.location.pathname);
    setUsername(localStorage.getItem("nameTh"));
  });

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
  const menuList = [
    { name: "Dashboard", link: "/main", icon: <DashboardIcon /> },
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
      name: "Discount Rate",
      link: "/setting/discount",
      icon: <PaidIcon />,
    },
    {
      name: "Color HEX",
      link: "/setting/colorHex",
      icon: <PaletteIcon />,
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
    }
  ]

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
              style={{ height: "38px" }}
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

          <ButtonBase onClick={handleClick}>
            <Typography
              variant="subtitle1"
              sx={{ mr: "10px", textTransform: "capitalize", color: "primary.main" }}
            >
              สวัสดี {username}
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
                <Button>Profile</Button>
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
          {/* <Typography
            variant="subtitle"
            sx={{
              paddingLeft: "1rem",
              marginTop: "1rem",
              fontSize: "15px",
              color: "primary.main",
            }}
          >
            Main Menu
          </Typography> */}
          {menuList.map((menu, index) => (
            <ListItem key={menu.name} disablePadding sx={{ "&:hover": { color: "primary.main" } }}>
              <ListItemButton href={menu.link} sx={{ backgroundColor: linkname === menu.link ? "primary.main" : "white", color: linkname === menu.link ? "white" : "", "&:hover": { color: "primary.main" } }}>
                <ListItemIcon sx={{ color: linkname === menu.link ? "white" : "primary.main", "&:hover": { color: "primary.main" } }}>{menu.icon}</ListItemIcon>
                <ListItemText primary={menu.name} />
              </ListItemButton>
            </ListItem>
          ))}
          {/* <Divider />
          <br></br>
          <Typography
            variant="subtitle"
            sx={{
              paddingLeft: "1rem",
              marginTop: "1rem",
              fontSize: "15px",
              color: "primary.main",
            }}
          >
            Companys
          </Typography> */}
           <Divider />
          <br></br>
          <Typography
            variant="subtitle"
            sx={{
              paddingLeft: "1rem",
              marginTop: "1rem",
              fontSize: "15px",
              color: "primary.main",
            }}
          >
            Manage Order
          </Typography>
          {menuManageOrder.map((menu, index) => (
            <ListItem key={menu.name} disablePadding sx={{ "&:hover": { color: "primary.main" } }}>
              <ListItemButton href={menu.link} sx={{ backgroundColor: linkname === menu.link ? "primary.main" : "white", color: linkname === menu.link ? "white" : "", "&:hover": { color: "primary.main" } }}>
                <ListItemIcon sx={{ color: linkname === menu.link ? "white" : "primary.main", "&:hover": { color: "primary.main" } }}>{menu.icon}</ListItemIcon>
                <ListItemText primary={menu.name} />
              </ListItemButton>
            </ListItem>
          ))}
          <Divider />
          <br></br>
          <Typography
            variant="subtitle"
            sx={{
              paddingLeft: "1rem",
              marginTop: "1rem",
              fontSize: "15px",
              color: "primary.main",
            }}
          >
            Settings Master Customers
          </Typography>
          {menusettingCompany.map((menu, index) => (
            <ListItem key={menu.name} disablePadding sx={{ "&:hover": { color: "primary.main" } }}>
              <ListItemButton href={menu.link} sx={{ backgroundColor: linkname === menu.link ? "primary.main" : "white", color: linkname === menu.link ? "white" : "", "&:hover": { color: "primary.main" } }}>
                <ListItemIcon sx={{ color: linkname === menu.link ? "white" : "primary.main", "&:hover": { color: "primary.main" } }}>{menu.icon}</ListItemIcon>
                <ListItemText primary={menu.name} />
              </ListItemButton>
            </ListItem>
          ))}
          <Divider />
          <br></br>
          <Typography
            variant="subtitle"
            sx={{
              paddingLeft: "1rem",
              marginTop: "1rem",
              fontSize: "15px",
              color: "primary.main",
            }}
          >
            Settings Master Product
          </Typography>
          {menusSettingProduct.map((menu, index) => (
            <ListItem key={menu.name} disablePadding sx={{ "&:hover": { color: "primary.main" } }}>
              <ListItemButton href={menu.link} sx={{ backgroundColor: linkname === menu.link ? "primary.main" : "white", color: linkname === menu.link ? "white" : "", "&:hover": { color: "primary.main" } }}>
                <ListItemIcon sx={{ color: linkname === menu.link ? "white" : "primary.main", "&:hover": { color: "primary.main" } }}>{menu.icon}</ListItemIcon>
                <ListItemText primary={menu.name} />
              </ListItemButton>
            </ListItem>
          ))}

          {/* <br></br>
          <Typography
            variant="subtitle"
            sx={{
              paddingLeft: "1rem",
              marginTop: "1rem",
              fontSize: "15px",
              color: "primary.main",
            }}
          >
            Settings Master User
          </Typography> */}
          {menusettinglist.map((menu, index) => (
            <ListItem key={menu.name} disablePadding sx={{ "&:hover": { color: "primary.main" } }}>
              <ListItemButton href={menu.link} sx={{ backgroundColor: linkname === menu.link ? "primary.main" : "white", color: linkname === menu.link ? "white" : "", "&:hover": { color: "primary.main" } }}>
                <ListItemIcon sx={{ color: linkname === menu.link ? "white" : "primary.main", "&:hover": { color: "primary.main" } }}>{menu.icon}</ListItemIcon>
                <ListItemText primary={menu.name} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider />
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
    </Box>
  );
};

export default NavbarContent;
