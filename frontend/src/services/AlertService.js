import Swal from "sweetalert2";

const showMessageError = (msg) => {
  Swal.fire({
    title: "Error!",
    text: msg,
    icon: "error",
    confirmButtonText: "OK",
  }).then((result) => {
    if (result.isConfirmed) {
    }
  });
};

const showMessageErrorAPI = (data)=>{
  let title = data.status == null ? "Error !" : `Status ${data.status} ${data.error}`;
  Swal.fire({
    title: title,
    text: `${data.message}`,
    icon: "error",
    confirmButtonText: "OK",
  }).then((result) => {
    if (result.isConfirmed) {
    }
  });
}

const showMessageErrorAndRedirect = (msg, redirectUrl) => {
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
};

const showMessageSuccess = (msg) => {
  Swal.fire({
    title: "Success",
    text: msg,
    icon: "success",
    confirmButtonText: "OK",
  }).then((result) => {
    if (result.isConfirmed) {
    }
  });
};

const showMessageSuccessAndRedirect = (msg, redirectUrl) => {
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
};

const showConfirmSubmitForm = async (msg, msgConfirm) => {
  Swal.fire({
    title: "คุณแน่ใจใช่หรือไม่",
    text: msg,
    icon: "success",
    confirmButtonText: "OK",
    showCancelButton: true,
  }).then((result) => {
    if (result.isConfirmed) {
      return true;
    }
  });
};
const AlertService = {
  showMessageError,
  showMessageErrorAPI,
  showMessageErrorAndRedirect,
  showMessageSuccess,
  showMessageSuccessAndRedirect,
  showConfirmSubmitForm,
};
export default AlertService;
