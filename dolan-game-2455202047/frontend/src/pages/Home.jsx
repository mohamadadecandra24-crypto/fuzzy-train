import React, { useState } from 'react';
import { Link } from 'react-router-dom'; // Gunakan ini jika memakai React Router

export default function Home() {
    const [highlightAbout, setHighlightAbout] = useState(false);

    // Fungsi untuk tombol "Pelajari Lebih Lanjut" (Gambar 3)
    const handlePelajariLebihLanjut = (e) => {
        e.preventDefault();
        const tentangSection = document.getElementById('tentang-dolan');
        if (tentangSection) {
            tentangSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Aktifkan highlight sementara selama 2 detik
            setHighlightAbout(true);
            setTimeout(() => {
                setHighlightAbout(false);
            }, 2000);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
            {/* HERO & FEATURED GAME CARD (Sesuai Tampilan Gambar 3) */}
            <section className="max-w-6xl mx-auto px-4 py-12 md:py-20">
                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">

                    {/* Kolom Kiri: Informasi & Tombol Aksi */}
                    <div className="lg:col-span-6 p-8 md:p-12 space-y-6">
                        {/* Badge NEW */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold tracking-wider uppercase">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            NEW • Game Edukasi
                        </div>

                        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                            DOLAN
                        </h1>

                        <p className="text-slate-600 text-base md:text-lg leading-relaxed">
                            Jelajahi kekayaan budaya dan petualangan seru sambil belajar!
                            Selesaikan berbagai misi interaktif dan kumpulkan poin pengetahuanmu.
                        </p>

                        {/* Tombol Aksi */}
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <Link
                                to="/dolan"
                                className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                            >
                                Mainkan Sekarang
                            </Link>

                            <button
                                onClick={handlePelajariLebihLanjut}
                                className="px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-all"
                            >
                                Pelajari Lebih Lanjut
                            </button>
                        </div>
                    </div>

                    {/* Kolom Kanan: Preview Gambar Game DOLAN */}
                    <div className="lg:col-span-6 bg-gradient-to-br from-indigo-50 to-sky-100 p-8 md:p-12 flex justify-center items-center h-full">
                        <div className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                            <img
                                src="/images/dolan-preview.png"
                                alt="Preview Game Edukasi DOLAN"
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION TENTANG (Target Scroll & Highlight dari Gambar 3) */}
            <section className="max-w-5xl mx-auto px-4 pb-20">
                <div
                    id="tentang-dolan"
                    className={`p-8 md:p-10 rounded-3xl bg-white border transition-all duration-700 ${highlightAbout
                            ? 'ring-4 ring-indigo-400 border-indigo-500 shadow-2xl bg-indigo-50/30'
                            : 'border-slate-200 shadow-sm'
                        }`}
                >
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                        Tentang Game Edukasi DOLAN
                    </h2>
                    <p className="text-slate-600 leading-relaxed mb-6">
                        <strong>DOLAN</strong> merupakan aplikasi permainan edukatif berbasis web yang dirancang
                        untuk mengenalkan wawasan nusantara, budaya lokal, dan logika pemecahan masalah
                        secara interaktif dan menyenangkan.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <h3 className="font-bold text-slate-800 mb-1">Interaktif</h3>
                            <p className="text-sm text-slate-600">Tantangan kuis dan eksplorasi visual yang mudah dimainkan.</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <h3 className="font-bold text-slate-800 mb-1">Edukatif</h3>
                            <p className="text-sm text-slate-600">Materi pembelajaran dikemas dalam alur cerita permainan.</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <h3 className="font-bold text-slate-800 mb-1">Responsif</h3>
                            <p className="text-sm text-slate-600">Dapat dimainkan langsung melalui browser desktop maupun ponsel.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}