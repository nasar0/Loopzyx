import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_URL } from '../config/config';

const Verificar = () => {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // email viene del navigate('/verificar', { state: { email } })
  const email = location.state?.email;

  useEffect(() => {
    const inputs = document.querySelectorAll('input[name="code[]"]');

    inputs.forEach((input, index) => {
      // Solo números
      input.addEventListener("input", function () {
        this.value = this.value.replace(/[^0-9]/g, "");
        const newCode = [...code];
        newCode[index] = this.value;
        setCode(newCode);

        if (this.value.length === 1 && index < inputs.length - 1) {
          inputs[index + 1].focus();
        }
      });

      // Retroceso → vuelve atrás
      input.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && this.value.length === 0 && index > 0) {
          inputs[index - 1].focus();
        }
      });

      // 👇 Nuevo: pegar código completo
      input.addEventListener("paste", function (e) {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
        if (pasted.length === 6) {
          const newCode = pasted.split("");
          setCode(newCode);
          inputs.forEach((inp, i) => (inp.value = newCode[i] || ""));
          inputs[inputs.length - 1].focus();
        }
      });
    });
  }, [code]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullCode = code.join("");

    if (fullCode.length !== 6) {
      setError("El código debe tener 6 dígitos");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, codigo: fullCode }),
      });

      const data = await res.json();

      if (res.ok) {
        navigate("/"); // éxito → va al home
      } else {
        setError(data.message || "Código incorrecto");
      }
    } catch (err) {
      console.error("Error en verificación:", err);
      setError("Error en el servidor");
    }
  };
  const verCodigo = async () => {
    try {
      const res = await fetch(`${API_URL}/code`, { 
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setCode(data.code.split(""));
      } else {
        setError(data.message || "Error al obtener el código");
      }
    } catch (err) {
      console.error("Error en obtener código:", err);
      setError("Error en el servidor");
    }
  };
  return (
    <div className="bg-[#000F22] min-h-screen flex items-center justify-center font-sans">
      <div className="w-full max-w-md mx-auto relative overflow-visible">
        <div className="bg-[#021B3A] rounded-lg shadow-lg overflow-hidden border-4 border-[#72b5f5] relative z-10">
          <div className="bg-[#315fd7] px-6 py-4 border-b-4 border-[#72b5f5]">
            <h2 className="text-white text-2xl font-bold text-center">
              Verificación de Código
            </h2>
          </div>

          <div className="px-8 pt-6">
            <p className="text-sm text-center mb-4 text-[#C2E8FF]">
              Hemos enviado un código de 6 dígitos a tu correo electrónico.
              Ingresa el código a continuación para verificar tu cuenta.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 pt-2 pb-8 mb-4">
            <div
              className="flex justify-center mb-6"
              id="code-inputs-container"
            >
              {code.map((digit, i) => (
                <input
                  key={i}
                  type="text"
                  name="code[]"
                  maxLength="1"
                  value={digit}
                  onChange={() => { }} // el control real lo maneja el useEffect
                  className="w-12 h-12 mx-1 text-2xl text-center border-2 border-[#315fd7] rounded-lg focus:border-[#72b5f5] focus:outline-none bg-[#0c1437] text-[#C2E8FF]"
                  autoFocus={i === 0}
                  id={`code-${i}`}
                  data-index={i}
                />
              ))}
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center mb-4">{error}</p>
            )}

            <div className="flex flex-col items-center justify-center mb-4 gap-3">
              {/* Botón principal */}
              <button
                type="submit"
                className="bg-[#315fd7] hover:bg-[#1c3aa9] text-white font-bold py-3 px-6 rounded-full border-4 border-[#72b5f5] focus:outline-none transform hover:scale-105 transition-transform shadow-md"
              >
                Verificar Código
              </button>

              {/* Botón secundario */}
              <button
                onClick={verCodigo}
                className="bg-[#021B3A] hover:bg-[#0c1437] text-[#72b5f5] font-semibold px-5 py-2 rounded-full border-2 border-[#72b5f5] shadow-sm hover:shadow-md transform hover:scale-105 transition-all text-xs"
              >
                Ayuda
              </button>
            </div>

          </form>

          <div className="bg-[#0c1437] px-6 py-3">
            <p className="text-xs text-[#C2E8FF]/70 text-center">© Loopzyx API</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verificar;
