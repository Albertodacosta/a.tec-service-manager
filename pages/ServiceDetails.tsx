
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getServiceById, getClients, getDevices, ANONYMOUS_CLIENT_ID } from '../services/db';
import { Service, Client, Device, ServicePriority } from '../types';
import { Printer, ArrowLeft, CheckCircle, XCircle, Edit, Cpu, HardDrive, Monitor, MessageCircle, Mail, Share2 } from 'lucide-react';

const ServiceDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [device, setDevice] = useState<Device | null>(null);

  useEffect(() => {
    if (id) {
      const s = getServiceById(id);
      if (s) {
        setService(s);
        setClient(getClients().find(c => c.id === s.client_id) || null);
        setDevice(getDevices().find(d => d.id === s.device_id) || null);
      }
    }
  }, [id]);

  if (!service || !client || !device) return <div className="p-8 text-center text-slate-400">Carregando ou não encontrado...</div>;

  const handleShareWhatsapp = () => {
    if (!client || !service || !device) return;
    const phone = client.telefone.replace(/\D/g, '');
    const message = `Olá ${client.nome}, o serviço no seu ${device.modelo} foi finalizado!\n\n*Resumo:*\nStatus: ${service.status}\nValor Total: R$ ${service.valor_cobrado.toFixed(2)}\n\nPode vir buscar quando quiser!`;
    const url = `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleShareEmail = () => {
    if (!client || !service || !device) return;
    const subject = `Serviço Concluído - ${device.modelo}`;
    const body = `Olá ${client.nome},\n\nO serviço no seu ${device.modelo} foi concluído com sucesso.\n\nDetalhes:\nID Serviço: ${service.id}\nValor Total: R$ ${service.valor_cobrado.toFixed(2)}\n\nAtenciosamente,\nA.Tec Assistência`;
    window.location.href = `mailto:${client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const isAnonymous = client.id === ANONYMOUS_CLIENT_ID;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 no-print gap-4">
        <Link to="/history" className="flex items-center gap-2 text-slate-400 hover:text-white transition self-start md:self-auto">
          <ArrowLeft size={20} /> Voltar
        </Link>
        <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
            {!isAnonymous && (
                <>
                    <button onClick={handleShareWhatsapp} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition">
                        <MessageCircle size={18} /> <span className="hidden sm:inline">WhatsApp</span>
                    </button>
                    <button onClick={handleShareEmail} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition">
                        <Mail size={18} /> <span className="hidden sm:inline">Email</span>
                    </button>
                </>
            )}
            <Link to={`/new-service/${service.id}`} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition">
                <Edit size={18} /> Editar
            </Link>
            <button onClick={() => window.print()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                <Printer size={20} /> Imprimir
            </button>
        </div>
      </div>

      <div className="bg-white text-black p-8 rounded-xl shadow-xl print:shadow-none print:w-full">
        {/* Header */}
        <div className="border-b-2 border-slate-200 pb-6 mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">A.Tec Service</h1>
            <p className="text-slate-500">Ordem de Serviço #{service.id.toUpperCase()}</p>
            <p className="text-sm text-slate-400 mt-1">{new Date(service.data).toLocaleDateString()} {new Date(service.data).toLocaleTimeString()}</p>
          </div>
          <div className="text-right">
             <div className="bg-slate-100 px-4 py-2 rounded text-sm font-bold uppercase tracking-wider mb-2">
               {service.status}
             </div>
             <div className="flex flex-col items-end gap-1">
                 <div className="text-blue-600 font-bold text-sm">
                    {service.service_category || 'Serviço Geral'}
                 </div>
                 {service.priority && (
                     <span className={`text-xs px-2 py-1 rounded text-white ${
                         service.priority === ServicePriority.LOW ? 'bg-gray-400' :
                         service.priority === ServicePriority.HIGH ? 'bg-red-500' :
                         service.priority === ServicePriority.URGENT ? 'bg-red-700 font-bold' :
                         'bg-blue-400'
                     }`}>
                         Prioridade {service.priority}
                     </span>
                 )}
             </div>
          </div>
        </div>

        {/* Client & Device */}
        <div className="grid grid-cols-2 gap-8 mb-8">
           <div>
             <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-2 border-b pb-1">Cliente</h3>
             <p className="font-bold text-lg">{client.nome}</p>
             <p>{client.telefone}</p>
             <p className="text-sm text-slate-500">{client.email}</p>
             {isAnonymous && <p className="text-xs text-red-500 italic mt-1">* Cliente Balcão / Não registrado</p>}
           </div>
           <div>
             <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-2 border-b pb-1">Dispositivo</h3>
             <p className="font-bold text-lg">{device.modelo}</p>
             <p>{device.marca} - {device.cor} <span className="text-xs text-slate-400">({device.type})</span></p>
             <p className="font-mono text-sm bg-slate-100 inline-block px-2 py-1 rounded mt-1">S/N: {device.imei}</p>
             
             {/* Tech Specs */}
             {(device.cpu || device.ram || device.storage) && (
                 <div className="mt-2 text-xs text-slate-600 grid grid-cols-2 gap-1">
                     {device.cpu && <span>CPU: {device.cpu}</span>}
                     {device.ram && <span>RAM: {device.ram}</span>}
                     {device.storage && <span>HD/SSD: {device.storage}</span>}
                     {device.os && <span>OS: {device.os}</span>}
                 </div>
             )}
           </div>
        </div>

        {/* Checklist Summary */}
        <div className="mb-8">
           <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-4 border-b pb-1">Checklist Técnico</h3>
           <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
             {service.checklist.map((item, i) => (
               <div key={i} className="flex justify-between items-center border-b border-slate-100 py-1">
                 <span>{item.item}</span>
                 {item.concluido ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-300" />}
               </div>
             ))}
           </div>
        </div>
        
        {/* Risk Assessment */}
        <div className="mb-8 bg-slate-50 p-4 rounded border border-slate-200">
           <h3 className="font-bold text-slate-900 text-sm mb-2">Avaliação de Risco</h3>
           <p className="text-sm">Nível: <span className="font-bold">{service.risco}</span></p>
           <p className="text-sm italic mt-1">{service.notas_risco || 'Nenhuma nota de risco.'}</p>
        </div>

        {/* Photos (Print friendly version - smaller) */}
        <div className="mb-8">
           <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-4 border-b pb-1">Evidências Fotográficas</h3>
           <div className="grid grid-cols-4 gap-4">
              {service.photos.slice(0, 8).map(p => (
                 <div key={p.id} className="aspect-square bg-slate-100 rounded border overflow-hidden">
                    <img src={p.url_da_foto} className="w-full h-full object-cover grayscale print:grayscale-0" alt="Evidencia" />
                 </div>
              ))}
           </div>
           {service.photos.length > 8 && <p className="text-xs text-center mt-2 text-slate-500">+ {service.photos.length - 8} fotos arquivadas no sistema.</p>}
        </div>

        {/* Footer / Financials */}
        <div className="border-t-2 border-slate-900 pt-6 flex justify-between items-end">
           <div className="w-1/2">
              <p className="text-xs text-slate-400 mb-8">
                 Declaro que recebi o aparelho acima nas condições descritas e autorizei o serviço realizado. Garantia de 90 dias para a peça trocada, não cobrindo danos líquidos ou quedas.
              </p>
              <div className="border-t border-black w-2/3 pt-2">
                 <p className="text-xs uppercase font-bold">Assinatura do Cliente</p>
              </div>
           </div>
           <div className="text-right">
              <p className="text-sm text-slate-500">Valor Total</p>
              <p className="text-3xl font-bold text-slate-900">R$ {service.valor_cobrado.toFixed(2)}</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;
