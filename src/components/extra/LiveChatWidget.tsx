import React from 'react';

const WHATSAPP_NUMBER = '8801400523305';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export const LiveChatWidget: React.FC = () => {
  return (
    <div className="fixed bottom-20 md:bottom-6 right-6 z-40">
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp (01400523305)"
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-2xl hover:scale-105 transition-all flex items-center justify-center relative group"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          className="w-7 h-7 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.295.6 4.537 1.74 6.51L3 29l6.658-1.746A12.94 12.94 0 0 0 16.004 29C23.176 29 29 23.168 29 16.004 29 8.832 23.176 3 16.004 3zm0 23.62c-1.973 0-3.908-.53-5.6-1.533l-.402-.238-3.951 1.036 1.055-3.852-.262-.417a10.57 10.57 0 0 1-1.622-5.612c0-5.844 4.756-10.6 10.6-10.6 5.844 0 10.6 4.756 10.6 10.6 0 5.844-4.756 10.6-10.6 10.6zm5.814-7.943c-.319-.16-1.886-.931-2.179-1.037-.292-.106-.505-.16-.718.16-.213.319-.824 1.037-1.01 1.25-.186.213-.372.24-.691.08-.319-.16-1.347-.497-2.565-1.584-.948-.846-1.588-1.891-1.774-2.21-.186-.319-.02-.491.14-.65.143-.143.319-.372.478-.558.16-.186.213-.319.319-.532.106-.213.053-.399-.027-.558-.08-.16-.718-1.729-.984-2.367-.259-.622-.522-.538-.718-.548-.186-.009-.399-.011-.612-.011-.213 0-.558.08-.851.399-.292.319-1.117 1.091-1.117 2.66 0 1.569 1.143 3.085 1.303 3.298.16.213 2.25 3.436 5.451 4.819.761.329 1.356.525 1.819.672.764.243 1.46.209 2.01.127.613-.092 1.886-.771 2.152-1.516.266-.745.266-1.383.186-1.516-.08-.133-.293-.213-.612-.372z" />
        </svg>
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse"></span>
      </a>
    </div>
  );
};
