import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";

// --- TIPOS E INTERFACES ---
interface User {
  name: string;
  whatsapp: string;
  city: string;
}

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  sellerName: string;
  sellerWhatsapp: string;
  sellerPix: string;
  status: 'active' | 'sold';
  createdAt: number;
}

// --- SERVIÇO DE IA (GEMINI 3 PRO) ---
const analyzeProduct = async (desc: string, imgBase64?: string) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });
  try {
    const parts: any[] = [{ text: `Analise para o marketplace RENOVA: "${desc}". Gere um anúncio persuasivo. Retorne JSON: title (curto), category (Eletrônicos, Móveis, Vestuário, Livros, Esportes, Outros), suggestedPrice (número), optimizedDescription (focada em economia circular).` }];
    if (imgBase64) {
      parts.push({ 
        inlineData: { 
          mimeType: "image/jpeg", 
          data: imgBase64.includes(',') ? imgBase64.split(',')[1] : imgBase64 
        } 
      });
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: { parts },
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                suggestedPrice: { type: Type.NUMBER },
                optimizedDescription: { type: Type.STRING }
            }
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (e) { 
    console.error("AI Error:", e);
    return null; 
  }
};

// --- COMPONENTES ---

const App = () => {
  const [view, setView] = useState('landing');
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);

  // Persistência
  useEffect(() => {
    const savedUser = localStorage.getItem('renova_user_v4');
    const savedProds = localStorage.getItem('renova_products_v4');
    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedProds) setProducts(JSON.parse(savedProds));
    else {
      // Itens iniciais exemplo
      const demo = [
        { id: '1', title: 'Violão Yamaha C40', description: 'Excelente estado, som brilhante.', price: 550, category: 'Outros', imageUrl: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400', sellerName: 'Renova', sellerWhatsapp: '551199999999', sellerPix: 'demo@pix', status: 'active', createdAt: Date.now() },
        { id: '2', title: 'iPhone 13 128GB', description: 'Bateria 92%, sem riscos.', price: 3200, category: 'Eletrônicos', imageUrl: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400', sellerName: 'Renova', sellerWhatsapp: '551199999999', sellerPix: 'demo@pix', status: 'active', createdAt: Date.now() }
      ] as Product[];
      setProducts(demo);
    }
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('renova_user_v4', JSON.stringify(user));
    localStorage.setItem('renova_products_v4', JSON.stringify(products));
  }, [user, products]);

  // View: Login
  if (!user) {
    return (
      <div className="min-h-screen bg-emerald-50 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl max-w-md w-full border border-emerald-100 animate-in fade-in zoom-in duration-500">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-emerald-600 rounded-3xl mx-auto mb-4 flex items-center justify-center text-white text-4xl font-black shadow-xl shadow-emerald-200">R</div>
            <h1 className="text-3xl font-black text-gray-900">App RENOVA</h1>
            <p className="text-emerald-600 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">Sustentabilidade Lucrativa</p>
          </div>
          <form className="space-y-4" onSubmit={(e: any) => {
            e.preventDefault();
            setUser({ name: e.target.name.value, whatsapp: e.target.wa.value, city: e.target.city.value });
          }}>
            <input name="name" required placeholder="Seu nome" className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-medium transition-all" />
            <input name="wa" required placeholder="WhatsApp (DDD + Número)" className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-medium transition-all" />
            <input name="city" required placeholder="Sua Cidade" className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-medium transition-all" />
            <button className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-emerald-100 hover:bg-emerald-700 hover:-translate-y-1 transition-all active:scale-95">ENTRAR NO RENOVA</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9]">
      {/* Navbar */}
      <nav className="glass sticky top-0 z-50 border-b border-emerald-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView('landing')}>
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-lg group-hover:rotate-12 transition-transform">R</div>
            <span className="text-2xl font-black text-emerald-900 tracking-tighter">RENOVA</span>
          </div>
          <div className="hidden md:flex gap-10 font-bold text-gray-400">
            <button onClick={() => setView('catalog')} className={`hover:text-emerald-600 transition-colors ${view === 'catalog' ? 'text-emerald-600 font-black' : ''}`}>Catálogo</button>
            <button onClick={() => setView('dashboard')} className={`hover:text-emerald-600 transition-colors ${view === 'dashboard' ? 'text-emerald-600 font-black' : ''}`}>Meus Itens</button>
            <a href="https://instagram.com/app.renova" target="_blank" className="hover:text-pink-500 transition-colors">Instagram</a>
          </div>
          <button onClick={() => setView('sell')} className="bg-emerald-600 text-white px-7 py-3 rounded-2xl font-black shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all hover:scale-105 active:scale-95">
            ANUNCIE GRÁTIS
          </button>
        </div>
      </nav>

      <main className="flex-grow">
        {/* VIEW: LANDING */}
        {view === 'landing' && (
          <div className="pt-24 pb-32 px-6 text-center relative">
            <div className="container mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <div className="inline-block bg-emerald-50 text-emerald-700 px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-10 border border-emerald-100">
                Economia Circular em Ação
              </div>
              <h2 className="text-emerald-600 font-black text-4xl md:text-6xl tracking-tighter animate-float mb-8">
                NÃO USA MAIS ? VENDA AQUI !
              </h2>
              <h1 className="text-6xl md:text-[8rem] font-black text-gray-900 tracking-tighter leading-[0.8] mb-10">
                O seu desapego <br/><span className="text-emerald-600 underline decoration-emerald-100 decoration-8">vira lucro.</span>
              </h1>
              <p className="text-gray-500 text-xl md:text-2xl max-w-2xl mx-auto font-medium mb-14 leading-relaxed">
                A plataforma inteligente que usa IA para ajudar você a vender rápido e salvar o planeta. Compre e venda sem intermediários.
              </p>
              
              <div className="flex flex-col items-center gap-12">
                <button onClick={() => setView('catalog')} className="bg-emerald-600 text-white px-20 py-8 rounded-[3rem] text-3xl font-black shadow-2xl shadow-emerald-200 hover:scale-105 hover:bg-emerald-700 transition-all active:scale-95">
                  Explorar Catálogo
                </button>
                
                <div className="flex flex-col items-center gap-4">
                  <div className="flex -space-x-4">
                    {[1,2,3,4,5,6,7].map(i => (
                      <img key={i} src={`https://i.pravatar.cc/150?u=renova${i}`} className="w-14 h-14 rounded-full border-4 border-white shadow-xl object-cover" alt="User" />
                    ))}
                    <div className="w-14 h-14 rounded-full border-4 border-white bg-emerald-100 flex items-center justify-center text-emerald-700 font-black text-xs shadow-xl">+4k</div>
                  </div>
                  <p className="text-sm font-bold text-gray-400">Junte-se a <span className="text-emerald-600">+4.200 membros</span> ativos!</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: CATALOG */}
        {view === 'catalog' && (
          <div className="container mx-auto px-6 py-16 max-w-7xl">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div>
                <h2 className="text-5xl font-black text-gray-900 tracking-tighter mb-2">Renove seu espaço</h2>
                <p className="text-gray-400 font-bold text-lg">Garimpos exclusivos da nossa comunidade</p>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {['Todos', 'Eletrônicos', 'Móveis', 'Vestuário', 'Esportes', 'Outros'].map(c => (
                  <button key={c} className="px-6 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-black text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all whitespace-nowrap shadow-sm">
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {products.map(p => (
                <div key={p.id} className="bg-white rounded-[3rem] border border-gray-50 overflow-hidden hover:shadow-2xl transition-all group flex flex-col h-full animate-in fade-in slide-in-from-bottom-5">
                  <div className="aspect-[4/5] relative overflow-hidden bg-gray-50">
                    <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={p.title} />
                    <div className="absolute top-5 left-5 bg-white/95 backdrop-blur px-4 py-1.5 rounded-full text-[10px] font-black uppercase text-emerald-700 shadow-sm border border-emerald-50">
                      {p.category}
                    </div>
                  </div>
                  <div className="p-8 flex flex-col flex-grow">
                    <h3 className="font-black text-gray-800 text-xl mb-3 group-hover:text-emerald-600 transition-colors line-clamp-1">{p.title}</h3>
                    <p className="text-gray-400 text-sm font-medium mb-6 line-clamp-2 leading-relaxed">{p.description}</p>
                    <div className="mt-auto flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Preço Pix</span>
                        <span className="text-3xl font-black text-gray-900 tracking-tighter">R$ {p.price}</span>
                      </div>
                      <a href={`https://wa.me/${p.sellerWhatsapp.replace(/\D/g, '')}?text=Olá! Gostaria de comprar o seu "${p.title}" que vi no RENOVA.`} 
                         target="_blank" 
                         className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
                        →
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: SELL (IA FLOW) */}
        {view === 'sell' && (
          <div className="container mx-auto px-6 py-16 max-w-2xl">
            <div className="bg-white p-12 rounded-[3.5rem] shadow-xl border border-emerald-50 space-y-10 animate-in zoom-in duration-300">
              <div className="text-center">
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter mb-2">Anuncie Grátis</h2>
                <p className="text-emerald-600 font-black text-xs uppercase tracking-widest">Inteligência Artificial a seu serviço</p>
              </div>

              <div className="space-y-6">
                <div onClick={() => document.getElementById('up')?.click()} className="aspect-video bg-gray-50 border-2 border-dashed border-emerald-100 rounded-[2.5rem] flex items-center justify-center cursor-pointer overflow-hidden group relative transition-colors hover:bg-emerald-50">
                  <input id="up" type="file" className="hidden" accept="image/*" onChange={(e: any) => {
                    const f = e.target.files[0];
                    if (f) { const r = new FileReader(); r.onloadend = () => { (window as any).tempImg = r.result; (document.getElementById('preview') as any).src = r.result; }; r.readAsDataURL(f); }
                  }} />
                  <img id="preview" className="w-full h-full object-cover hidden" onLoad={(e:any) => e.target.classList.remove('hidden')} />
                  <div className="text-center group-hover:scale-110 transition-transform p-4">
                    <span className="text-5xl block mb-2">📸</span>
                    <span className="text-gray-400 font-bold">Subir Foto Real do Item</span>
                  </div>
                </div>

                <textarea id="desc" placeholder="Dê alguns detalhes simples para a IA..." className="w-full p-6 bg-gray-50 rounded-3xl h-36 outline-none border-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-medium text-gray-600" />
                
                <button onClick={async () => {
                  const descVal = (document.getElementById('desc') as any).value;
                  const imgVal = (window as any).tempImg;
                  if (!descVal && !imgVal) return alert("Suba uma foto ou escreva uma descrição!");
                  setLoadingAI(true);
                  const res = await analyzeProduct(descVal, imgVal);
                  if (res) {
                    (document.getElementById('title') as any).value = res.title;
                    (document.getElementById('price') as any).value = res.suggestedPrice;
                    (document.getElementById('desc') as any).value = res.optimizedDescription;
                    (document.getElementById('cat') as any).value = res.category;
                  }
                  setLoadingAI(false);
                }} disabled={loadingAI} className="w-full py-5 bg-purple-600 text-white rounded-3xl font-black text-sm shadow-xl shadow-purple-100 hover:bg-purple-700 transition-all flex items-center justify-center gap-2">
                  {loadingAI ? "🤖 Analisando seu item..." : "✨ OTIMIZAR COM INTELIGÊNCIA ARTIFICIAL"}
                </button>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-300 uppercase ml-4">Título</label>
                    <input id="title" className="w-full p-4 bg-gray-50 rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-300 uppercase ml-4">Preço (R$)</label>
                    <input id="price" type="number" className="w-full p-4 bg-gray-50 rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-bold" />
                  </div>
                </div>

                <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-300 uppercase ml-4">Categoria</label>
                    <select id="cat" className="w-full p-4 bg-gray-50 rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-bold text-gray-500">
                        <option>Outros</option>
                        <option>Eletrônicos</option>
                        <option>Móveis</option>
                        <option>Vestuário</option>
                        <option>Livros</option>
                        <option>Esportes</option>
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-300 uppercase ml-4">Sua Chave Pix</label>
                    <input id="pix" placeholder="E-mail ou CPF" className="w-full p-4 bg-gray-50 rounded-2xl outline-none ring-1 ring-gray-100 focus:ring-2 focus:ring-emerald-500 font-mono" />
                </div>
                
                <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 text-xs text-emerald-800 font-medium leading-relaxed">
                   <strong>TERMOS DE SEGURANÇA:</strong> Venda em locais públicos. O RENOVA não retém pagamentos. Ao vender, você concorda em contribuir com 10% de comissão voluntária para manter a plataforma ativa.
                </div>

                <button onClick={() => {
                  const title = (document.getElementById('title') as any).value;
                  const price = (document.getElementById('price') as any).value;
                  const pix = (document.getElementById('pix') as any).value;
                  const desc = (document.getElementById('desc') as any).value;
                  if (!title || !price || !pix) return alert("Dados incompletos!");
                  
                  const p: Product = {
                    id: Math.random().toString(36).substr(2, 9),
                    title,
                    price: Number(price),
                    description: desc,
                    category: (document.getElementById('cat') as any).value,
                    imageUrl: (window as any).tempImg || 'https://images.unsplash.com/photo-1586769852044-692d6e692453?w=400',
                    sellerName: user.name,
                    sellerWhatsapp: user.whatsapp,
                    sellerPix: pix,
                    status: 'active',
                    createdAt: Date.now()
                  };
                  setProducts([p, ...products]);
                  setView('catalog');
                }} className="w-full py-6 bg-emerald-600 text-white rounded-[2.5rem] font-black text-xl shadow-2xl shadow-emerald-100 hover:bg-emerald-700 transition-all hover:scale-[1.02]">
                  Publicar Anúncio Agora
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: DASHBOARD */}
        {view === 'dashboard' && (
          <div className="container mx-auto px-6 py-20 max-w-4xl animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-12">
                <h2 className="text-4xl font-black tracking-tighter">Meus Desapegos</h2>
                <div className="bg-emerald-100 text-emerald-700 px-5 py-2 rounded-full font-black text-xs uppercase">
                    Vendedor Verificado
                </div>
            </div>
            
            <div className="space-y-6">
              {products.filter(p => p.sellerWhatsapp === user.whatsapp).length === 0 ? (
                <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
                  <span className="text-5xl block mb-4">🏠</span>
                  <p className="text-gray-400 font-bold text-xl">Você ainda não anunciou nada.</p>
                  <button onClick={() => setView('sell')} className="mt-4 text-emerald-600 font-black underline hover:text-emerald-800 transition-colors">Vender meu primeiro item</button>
                </div>
              ) : products.filter(p => p.sellerWhatsapp === user.whatsapp).map(p => (
                <div key={p.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-50 flex items-center justify-between gap-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-6">
                    <img src={p.imageUrl} className="w-24 h-24 rounded-3xl object-cover shadow-sm" />
                    <div>
                      <p className="font-black text-xl text-gray-800">{p.title}</p>
                      <p className="text-emerald-600 font-black text-lg">R$ {p.price}</p>
                      <p className="text-[10px] text-gray-300 font-black uppercase tracking-widest mt-1">{p.category}</p>
                    </div>
                  </div>
                  <button onClick={() => {
                    if (confirm("Deseja realmente excluir este anúncio?")) {
                        setProducts(products.filter(x => x.id !== p.id));
                    }
                  }} className="text-red-500 font-black px-8 py-4 hover:bg-red-50 rounded-2xl transition-colors">Excluir</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 py-20">
        <div className="container mx-auto px-6 text-center max-w-7xl">
          <div className="flex items-center justify-center gap-2 mb-10 opacity-30">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-white font-black text-sm">R</div>
            <span className="font-black text-gray-900 tracking-tighter text-xl">RENOVA</span>
          </div>
          <div className="flex flex-wrap justify-center gap-10 mb-12 font-bold text-sm text-gray-400">
            <a href="https://instagram.com/app.renova" className="hover:text-pink-500 transition-colors">Instagram Oficial</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Política de Privacidade</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Suporte</a>
          </div>
          <p className="text-gray-300 font-black text-[10px] uppercase tracking-[0.3em]">
            © 2024 RENOVA Market - Transformando o desapego em impacto positivo no planeta.
          </p>
        </div>
      </footer>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);