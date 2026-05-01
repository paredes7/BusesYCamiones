import React from "react";
import { FcGoogle } from "react-icons/fc";

export default function GoogleLoginButton() {
  return (
    <a
      href={route("google.redirect")}
      className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl 
                 border bg-white text-gray-800
                 hover:bg-[#02478f] hover:text-white transition-all duration-300 
                 shadow-[0_0_10px_rgba(2,71,143,0.2)] hover:shadow-[0_0_20px_rgba(2,71,143,0.4)]
                 active:scale-95 focus:ring-2 focus:outline-none"
      style={{ borderColor: '#9ab7ca' }}
    >
      <FcGoogle className="text-2xl bg-white rounded-full p-[2px]" />
      <span className="font-semibold text-sm sm:text-base tracking-wide">
        Continuar con Google
      </span>
    </a>
  );
}
