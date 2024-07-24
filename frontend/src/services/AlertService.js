import Swal from "sweetalert2";

const showMessageError = (msg) =>{
    Swal.fire({
        title: "Error!",
        text: msg,
        icon: "error",
        confirmButtonText: "OK",
      }).then((result) => {
        if (result.isConfirmed) {
        }
      });
}

const showMessageErrorAndRedirect = (msg, redirectUrl) =>{
    Swal.fire({
        title: "Error!",
        text: msg,
        icon: "error",
        confirmButtonText: "OK",
      }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = redirectUrl;
        }
      });
}

const showMessageSuccess = (msg) =>{
    Swal.fire({
        title: "Success",
        text: msg,
        icon: "success",
        confirmButtonText: "OK",
      }).then((result) => {
        if (result.isConfirmed) {
          
        }
      });
}

const showMessageSuccessAndRedirect = (msg, redirectUrl) =>{
  Swal.fire({
      title: "Success",
      text: msg,
      icon: "success",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
          window.location.href = redirectUrl;
      }
    });
}
const AlertService = {

    showMessageError,
    showMessageErrorAndRedirect,
    showMessageSuccess,
    showMessageSuccessAndRedirect
}
export default AlertService;