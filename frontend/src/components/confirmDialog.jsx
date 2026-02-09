// utils/confirmDialog.js
import Swal from 'sweetalert2';

export const confirmDialog = async ({
  title = 'Você tem certeza?',
  text = 'Essa ação não poderá ser desfeita!',
  confirmButtonText = 'Confirmar',
  cancelButtonText = 'Cancelar',
  icon = 'warning',
}) => {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
  });

  return result.isConfirmed;
};
