import { useState } from 'react';
import { Send, Car, FileText, User } from 'lucide-react';

interface QuoteFormProps {
    defaultBrand?: string;
    defaultParts?: string;
}

export const QuoteForm = ({ defaultBrand = '', defaultParts = '' }: QuoteFormProps) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        vin: '',
        brand: defaultBrand,
        model: '',
        year: '',
        parts: defaultParts
    });
    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('sending');

        try {
            const res = await fetch("https://formsubmit.co/ajax/hugo@importadoraema.com", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    _subject: `Nueva Cotización Web: ${formData.brand} ${formData.model}`,
                    ...formData
                })
            });

            if (res.ok) {
                setStatus('success');
                setFormData({ ...formData, parts: '', vin: '', year: '', model: '' }); // Clear some fields
            } else {
                setStatus('error');
            }
        } catch (error) {
            console.error(error);
            setStatus('error');
        }
    };

    if (status === 'success') {
        return (
            <div className="bg-white rounded-3xl shadow-2xl p-8 text-center border-l-4 border-green-500">
                <div className="bg-green-100 p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 text-green-600">
                    <Send className="w-10 h-10" />
                </div>
                <h3 className="text-3xl font-black text-gray-800 mb-2">¡Mensaje Enviado!</h3>
                <p className="text-gray-500 mb-6">Hemos recibido tu solicitud correctamente. Te responderemos al correo o teléfono indicado a la brevedad.</p>
                <button onClick={() => setStatus('idle')} className="text-ema-red font-bold underline">Enviar otra cotización</button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Vehicle Info */}
            <div className="col-span-1 md:col-span-2 space-y-4">
                <div className="flex items-center gap-2 text-ema-red font-bold uppercase text-xs tracking-wider mb-2 border-b border-gray-100 pb-2">
                    <Car className="w-4 h-4" /> Datos del Vehículo
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                        <label className="text-xs font-bold text-gray-500 ml-1">Marca</label>
                        <select name="brand" required onChange={handleChange} value={formData.brand} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all">
                            <option value="">Selecciona Marca</option>
                            <option value="Mitsubishi">Mitsubishi</option>
                            <option value="SsangYong">SsangYong</option>
                            <option value="Jeep">Jeep</option>
                            <option value="Chrysler">Chrysler</option>
                            <option value="Dodge">Dodge</option>
                            <option value="Ram">Ram</option>
                            <option value="Fiat">Fiat</option>
                            <option value="Chery">Chery</option>
                            <option value="JMC">JMC</option>
                            <option value="Omoda">Omoda</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>
                    <div className="relative">
                        <label className="text-xs font-bold text-gray-500 ml-1">Modelo</label>
                        <input type="text" name="model" required placeholder="Ej: L200" onChange={handleChange} value={formData.model} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                    </div>
                    <div className="relative">
                        <label className="text-xs font-bold text-gray-500 ml-1">Año</label>
                        <input type="number" name="year" required placeholder="Ej: 2023" onChange={handleChange} value={formData.year} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                    </div>
                    <div className="relative group">
                        <label className="text-xs font-bold text-ema-red ml-1 flex items-center gap-1">
                            VIN / N° Chasis (Opcional)
                        </label>
                        <input type="text" name="vin" placeholder="Para asegurar compatibilidad" onChange={handleChange} value={formData.vin} className="w-full bg-red-50 border border-red-100 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-red-200 text-ema-red font-medium" />
                    </div>
                </div>
            </div>

            {/* Parts & Contact */}
            <div className="col-span-1 md:col-span-2 space-y-4">
                <div className="flex items-center gap-2 text-ema-red font-bold uppercase text-xs tracking-wider mb-2 border-b border-gray-100 pb-2">
                    <FileText className="w-4 h-4" /> Lo que necesitas
                </div>
                <div>
                    <textarea name="parts" required rows={3} placeholder="Describe los repuestos..." onChange={handleChange} value={formData.parts} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300 resize-none"></textarea>
                </div>

                <div className="flex items-center gap-2 text-ema-red font-bold uppercase text-xs tracking-wider mb-2 border-b border-gray-100 pb-2 mt-4">
                    <User className="w-4 h-4" /> Tus Datos
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="name" required placeholder="Nombre" onChange={handleChange} value={formData.name} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                    <input type="tel" name="phone" required placeholder="Teléfono" onChange={handleChange} value={formData.phone} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-ema-red/20 transition-all placeholder:text-gray-300" />
                </div>
            </div>

            {/* Actions */}
            <div className="col-span-1 md:col-span-2 mt-4">
                <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="w-full bg-ema-dark hover:bg-black text-white font-black py-4 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg disabled:opacity-70"
                >
                    {status === 'sending' ? (
                        <span>Enviando...</span>
                    ) : (
                        <>
                            <Send className="w-5 h-5" /> ENVIAR COTIZACIÓN
                        </>
                    )}
                </button>
                <p className="text-center text-xs text-gray-400 mt-3">
                    Tus datos se enviarán a nuestro equipo de ventas para una cotización formal.
                </p>
            </div>
        </form>
    );
};
