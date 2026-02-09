// services/ativarRifa.js
import Swal from "sweetalert2";
import axios from "axios";
import { Link,} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const FRONT_BASE_URL = import.meta.env.VITE_FRONTEND_URL;

export async function ativarRifa(rifaId, token, fetchData = null) {

  try {
    const user = await axios.get(`${API_BASE_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log(user)

    if (!user.verified) {
      Swal.fire({
          title: "Conta não verificada!",
          text: "Confirme seu e-mail para ativar sua conta e publicar suas rifas.",
          icon: "warning"
        });
      return;
    }

  } catch (error) {
    console.error("Erro ao ativar rifa:", error);
  }


  const confirmado = await Swal.fire({
    title: "Deseja publicar a Rifa?",
    text: "Após publicação, alguns dados não poderão mais ser alterados.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sim, publicar",
    cancelButtonText: "Cancelar",
  });

  if (confirmado.isConfirmed) {
    try {
      await axios.patch(
        `${API_BASE_URL}/rifas/${rifaId}/ativar`,
        {},
        { headers: { 
          Authorization: `Bearer ${token}`,
          Link: `${FRONT_BASE_URL}/rifa/${rifaId}`} }
      );

      if (fetchData) {
          await fetchData(); 
      }

      const linkPublico = `${FRONT_BASE_URL}/rifa/${rifaId}`;

        Swal.fire({
          title: "Rifa Ativada!",
          text: "Sua rifa foi ativada! Você já pode compartilhar e começar a vender!",
          icon: "success",
          html: `
              <div class="flex w-full flex-col items-center justify-center rounded-2xl border border-green-400 bg-green-50 p-4">

                  <div class="mb-4 flex w-full items-center space-x-3">
                      <!-- Ícone -->
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 010 5.656l-3.536 3.536a4 4 0 01-5.656-5.656l1.414-1.414m9.192-9.192a4 4 0 015.656 5.656l-3.536 3.536a4 4 0 01-5.656-5.656l1.414-1.414" />
                      </svg>

                      <!-- Textos -->
                      <div class="flex flex-col">
                          <p class="text-left font-bold text-green-800">Link da sua campanha</p>
                          <p class="text-green-800 text-sm">Compartilhe este link para começar a vender</p>
                      </div>
                  </div>
                  

                  <div class="flex w-full overflow-hidden rounded-lg border border-green-200">
                      <input type="text" value="${linkPublico}" readonly class="flex-1 bg-white px-2 py-2 text-gray-700 outline-none" />
                      <button id="btn-copiar" class="bg-green-500 px-4 text-white hover:bg-green-600">
                          Copiar
                      </button>
                  </div>
              </div>
          `,
          confirmButtonText: "Sair",
          width: 600,
          didOpen: () => {
              const btn = document.getElementById("btn-copiar");
              btn.addEventListener("click", () => {
                  navigator.clipboard.writeText(linkPublico);
                  Swal.showValidationMessage("Link copiado!");
              });
          }
      });
    } catch (err) {
      console.error("Erro ao ativar rifa:", err);
    }
  }
}
