import PropTypes from 'prop-types';
import { useEffect } from "react";

const Scrolltop = ({ children }) => {
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, []);

  return children || null;
};

Scrolltop.propTypes = {
  children: PropTypes.node,
};
export default Scrolltop;
