import { useState } from 'react';
import { Send, Car, FileText, User } from 'lucide-react';

export const QuoteForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        vin: '',
        brand: '',
        model: '',
        year: '',
        parts: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const message = `*SOLICITUD DE COTIZACIÓN WEB* 🚗\n\n*Cliente:* ${formData.name}\n*Tel:* ${formData.phone}\n\n*Vehículo:*\n- Marca: ${formData.brand}\n- Modelo: ${formData.model}\n- Año: ${formData.year}\n- VIN/Chasis: ${formData.vin}\n\n*Repuestos Solicitados:*\n${formData.parts}`;

        const url = `https://wa.me/56957191271?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    return (
        <section id="cotizar" className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 relative">
            <div className="bg-ema-red p-6 text-white text-center">
                <h3 className="text-2xl font-black uppercase tracking-wide">Cotiza Tu Repuesto</h3>
                <p className="text-white/80 text-sm">Respuesta rápida vía WhatsApp</p>
            </div>

            <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Vehicle Info */}
                <div className="col-span-1 md:col-span-2 space-y-4">
                    <div className="flex items-center gap-2 text-ema-red font-bold uppercase text-xs tracking-wider mb-2 border-b border-gray-100 pb-2">
                        <Car className="w-4 h-4" /> Datos del Vehículo
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                            <label className="text-xs font-bold text-gray-500 ml-1">Marca</label>
                            <select name="brand" required onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all">
                                <option value="">Selecciona Marca</option>
                                <option value="Mitsubishi">Mitsubishi</option>
                                <option value="SsangYong">SsangYong</option>
                                <option value="Jeep">Jeep</option>
                                <option value="Dodge">Dodge</option>
                                <option value="Ram">Ram</option>
                                <option value="Fiat">Fiat</option>
                                <option value="Chery">Chery</option>
                                <option value="Otro">Otro</option>
                            </select>
                        </div>
                        <div className="relative">
                            <label className="text-xs font-bold text-gray-500 ml-1">Modelo</label>
                            <input type="text" name="model" required placeholder="Ej: L200, Grand Cherokee" onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                        </div>
                        <div className="relative">
                            <label className="text-xs font-bold text-gray-500 ml-1">Año</label>
                            <input type="number" name="year" required placeholder="Ej: 2023" onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                        </div>
                        <div className="relative group">
                            <label className="text-xs font-bold text-ema-red ml-1 flex items-center gap-1">
                                VIN / N° Chasis (Importante)
                            </label>
                            <input type="text" name="vin" placeholder="Para asegurar compatibilidad" onChange={handleChange} className="w-full bg-red-50 border border-red-100 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-red-200 text-ema-red font-medium" />
                        </div>
                    </div>
                </div>

                {/* Parts & Contact */}
                <div className="col-span-1 md:col-span-2 space-y-4">
                    <div className="flex items-center gap-2 text-ema-red font-bold uppercase text-xs tracking-wider mb-2 border-b border-gray-100 pb-2">
                        <FileText className="w-4 h-4" /> Lo que necesitas
                    </div>
                    <div>
                        <textarea name="parts" required rows={3} placeholder="Describe los repuestos (Ej: Filtro de aceite y pastillas de freno delanteras)" onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300 resize-none"></textarea>
                    </div>

                    <div className="flex items-center gap-2 text-ema-red font-bold uppercase text-xs tracking-wider mb-2 border-b border-gray-100 pb-2 mt-4">
                        <User className="w-4 h-4" /> Tus Datos
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="name" required placeholder="Nombre Completo" onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                        <input type="tel" name="phone" required placeholder="Teléfono" onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                    </div>
                </div>

                <div className="col-span-1 md:col-span-2 mt-4">
                    <button type="submit" className="w-full bg-ema-red hover:bg-red-700 text-white font-black py-4 px-6 rounded-xl shadow-lg hover:shadow-red-500/40 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 text-lg">
                        <Send className="w-5 h-5" />
                        ENVIAR COTIZACIÓN POR WHATSAPP
                    </button>
                    <p className="text-center text-xs text-gray-400 mt-3">
                        Al enviar, se abrirá tu WhatsApp con los datos precargados listos para enviar.
                    </p>
                </div>
            </form>
        </section>
    );
};
