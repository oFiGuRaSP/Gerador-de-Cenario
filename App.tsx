import React, { useState, useRef } from 'react';
import { Season, Lighting, AspectRatio, AgeGroup, Scenery } from './types';
import { generateFashionCollage, validateIsBag } from './services/geminiService';
import heic2any from 'heic2any';
import { 
  Upload, 
  Loader2, 
  Sparkles, 
  Download, 
  RotateCcw, 
  ChevronRight,
  ShoppingBag,
  AlertCircle,
  MapPin,
  Image as ImageIcon,
  Smartphone,
  Layout
} from 'lucide-react';

const App: React.FC = () => {
  const [bagImage, setBagImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'normal' | 'iphone'>('normal');
  
  const [season, setSeason] = useState<Season>(Season.Summer);
  const [lighting, setLighting] = useState<Lighting>(Lighting.Natural);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.Vertical);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(AgeGroup.Adult);
  const [scenery, setScenery] = useState<Scenery>(Scenery.Random);
  const [holdBag, setHoldBag] = useState<boolean>(true);
  const [addSparkles, setAddSparkles] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    let file = event.target.files?.[0];
    if (file) {
      setError(null);
      setValidationError(null);
      
      const fileName = file.name.toLowerCase();
      if (fileName.endsWith('.heic') || fileName.endsWith('.heif') || file.type === 'image/heic' || file.type === 'image/heif') {
        setIsConverting(true);
        try {
          const convertedBlob = await (heic2any as any)({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.8
          });
          const resultBlob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
          file = new File([resultBlob], fileName.replace(/\.(heic|heif)$/, '.jpg'), { type: 'image/jpeg' });
        } catch (err) {
          console.error("HEIC Conversion error:", err);
          setValidationError("Erro ao converter imagem HEIF. Tente uma foto em JPG ou PNG.");
          setIsConverting(false);
          return;
        } finally {
          setIsConverting(false);
        }
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setIsValidating(true);
        try {
          const isValid = await validateIsBag(base64);
          if (isValid) {
            setBagImage(base64);
            setValidationError(null);
          } else {
            setValidationError("Esta imagem não parece ser uma bolsa. Por favor, envie a foto de uma bolsa.");
            setBagImage(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }
        } catch (err) {
          setValidationError("Erro ao validar imagem. Tente novamente.");
        } finally {
          setIsValidating(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!bagImage) {
      setError("Por favor, envie uma foto da sua peça primeiro.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    setTimeout(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    try {
      const result = await generateFashionCollage({
        bagImage,
        season,
        lighting,
        aspectRatio,
        holdBag,
        addSparkles,
        ageGroup,
        scenery
      });
      setGeneratedImage(result);
    } catch (err) {
      setError("Ocorreu um erro ao gerar sua colagem. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `editorial-${Date.now()}.png`;
      link.click();
    }
  };

  const reset = () => {
    setBagImage(null);
    setGeneratedImage(null);
    setError(null);
    setValidationError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-[#f8f9f6] text-[#2c2e2a]">
      <header className="p-4 md:p-8 flex items-center justify-between border-b border-[#e8eadf]/50 sticky top-0 z-50 backdrop-blur-md bg-[#f8f9f6]/80">
        <div className="flex flex-col overflow-hidden">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tracking-tighter whitespace-nowrap olive-accent">
            Cenário Criativo
          </h1>
          <div className="flex items-center gap-2">
            <span className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] opacity-60">Market Bolsa</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setViewMode(viewMode === 'normal' ? 'iphone' : 'normal')}
            className={`p-2 rounded-xl border transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
              viewMode === 'iphone' ? 'bg-olive text-white border-olive' : 'bg-white border-[#e8eadf] text-olive hover:bg-[#f1f3ed]'
            }`}
          >
            {viewMode === 'iphone' ? <Layout className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
            <span className="hidden sm:inline">{viewMode === 'iphone' ? 'Vista Normal' : 'Modo iPhone'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-8">
          <section className="p-8 rounded-3xl shadow-sm border border-[#e8eadf] bg-white space-y-6">
            <div>
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 olive-accent" />
                1. Sua Peça
              </h2>
              <p className="text-sm opacity-60 mb-4">Escolha a peça central da sua editorial.</p>
              
              {!bagImage ? (
                <div 
                  onClick={() => !isValidating && !isConverting && fileInputRef.current?.click()}
                  className={`aspect-square rounded-2xl border-2 border-dashed transition-colors flex flex-col items-center justify-center group ${
                    isValidating || isConverting
                      ? 'cursor-wait border-olive' 
                      : 'bg-[#f1f3ed] border-[#d1d8c5] hover:border-olive'
                  }`}
                >
                  {isConverting ? (
                    <>
                      <Loader2 className="w-10 h-10 mb-2 animate-spin olive-accent" />
                      <span className="text-sm font-medium olive-accent text-center px-4">Convertendo HEIF...</span>
                    </>
                  ) : isValidating ? (
                    <>
                      <Loader2 className="w-10 h-10 mb-2 animate-spin olive-accent" />
                      <span className="text-sm font-medium olive-accent">Processando...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 mb-2 opacity-40 group-hover:scale-110 transition-transform" />
                      <span className="text-sm font-medium opacity-60">Upload (HEIF suportado)</span>
                    </>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    className="hidden" 
                    accept="image/*,.heic,.heif" 
                    disabled={isValidating || isConverting}
                  />
                </div>
              ) : (
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-inner group border border-[#e8eadf]">
                  <img src={bagImage} alt="Uploaded" className="w-full h-full object-cover" />
                  <button 
                    onClick={reset}
                    className="absolute top-2 right-2 p-2 rounded-full shadow-md bg-white/90 hover:bg-white olive-accent transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              )}
              
              {validationError && (
                <div className="mt-4 text-red-600 text-[11px] font-medium bg-red-50 p-3 rounded-xl border border-red-100 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {validationError}
                </div>
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 olive-accent" />
                2. Direção Criativa
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-2 font-bold">Estação</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(Season).map((s) => (
                      <button
                        key={s}
                        onClick={() => setSeason(s)}
                        className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                          season === s 
                            ? 'bg-olive text-white border-olive' 
                            : 'bg-transparent border-[#d1d8c5] hover:border-olive'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-2 font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Locação
                  </label>
                  <select 
                    value={scenery}
                    onChange={(e) => setScenery(e.target.value as Scenery)}
                    className="w-full bg-white border border-[#d1d8c5] rounded-xl py-2 px-3 text-sm outline-none focus:border-olive transition-colors cursor-pointer"
                  >
                    {Object.values(Scenery).map((sc) => (
                      <option key={sc} value={sc}>{sc}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-2 font-bold">Protagonista</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(AgeGroup).map((ag) => (
                      <button
                        key={ag}
                        onClick={() => setAgeGroup(ag)}
                        className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all flex items-center justify-center gap-1 ${
                          ageGroup === ag 
                            ? 'bg-olive text-white border-olive' 
                            : 'bg-transparent border-[#d1d8c5] hover:border-olive'
                        }`}
                      >
                        {ag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-2 font-bold">Aspecto</label>
                    <div className="flex gap-2">
                      {Object.values(AspectRatio).map((ar) => (
                        <button
                          key={ar}
                          onClick={() => setAspectRatio(ar)}
                          className={`flex-1 py-2 rounded-xl text-xs border transition-all ${
                            aspectRatio === ar 
                              ? 'bg-olive text-white border-olive' 
                              : 'bg-transparent border-[#d1d8c5] hover:border-olive'
                          }`}
                        >
                          {ar === AspectRatio.Vertical ? '9:16' : '16:9'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-2 font-bold text-center">Atmosfera</label>
                    <button
                      onClick={() => setAddSparkles(!addSparkles)}
                      className={`w-full py-2 rounded-xl text-xs border transition-all flex items-center justify-center gap-2 font-bold uppercase tracking-tight text-white shadow-sm ${
                        addSparkles 
                          ? 'bg-green-600 border-green-600 hover:bg-green-700' 
                          : 'bg-red-600 border-red-600 hover:bg-red-700'
                      }`}
                    >
                      {addSparkles ? 'Com Partículas' : 'Sem Partículas'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-2 font-bold">Luz</label>
                  <select 
                    value={lighting}
                    onChange={(e) => setLighting(e.target.value as Lighting)}
                    className="w-full bg-white border border-[#d1d8c5] rounded-xl py-2 px-3 text-sm outline-none focus:border-olive transition-colors cursor-pointer"
                  >
                    {Object.values(Lighting).map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      id="holdBag" 
                      checked={holdBag} 
                      onChange={() => setHoldBag(!holdBag)}
                      className="w-4 h-4 accent-olive cursor-pointer"
                    />
                    <label htmlFor="holdBag" className="text-sm font-medium opacity-80 cursor-pointer">Segurando o produto</label>
                  </div>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!bagImage || isGenerating || isValidating || isConverting}
                className={`w-full mt-8 py-4 rounded-2xl font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95 ${
                  !bagImage || isGenerating || isValidating || isConverting
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-olive text-white hover:bg-[#3d4434] shadow-[#4b533f]/20 hover:shadow-[#4b533f]/40'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Criando Cenário...
                  </>
                ) : (
                  <>
                    Criar Cenário
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </section>

          <section className="p-6 rounded-2xl border border-[#e8eadf] bg-[#f1f3ed] flex gap-4 transition-colors">
            <div className="p-2 rounded-full h-fit bg-white">
              <ImageIcon className="w-4 h-4 olive-accent" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-1">Look de Luxo</h3>
              <p className="text-xs opacity-60 leading-relaxed">
                Nossa IA analisa a cor da sua bolsa para criar outfits que harmonizam perfeitamente com a peça.
              </p>
            </div>
          </section>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6" ref={previewRef}>
          {viewMode === 'iphone' && generatedImage ? (
            <div className="flex flex-col items-center space-y-8 animate-in fade-in zoom-in">
              <div className="iphone-frame">
                <div className="iphone-notch"></div>
                <div className="iphone-screen">
                  <img src={generatedImage} alt="Mockup" className="w-full h-auto" />
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={downloadImage} className="px-6 py-2 bg-olive text-white rounded-full font-bold text-xs uppercase tracking-widest">Download</button>
                <button onClick={() => setViewMode('normal')} className="px-6 py-2 bg-white border border-olive text-olive rounded-full font-bold text-xs uppercase tracking-widest">Fechar Mockup</button>
              </div>
            </div>
          ) : (
            <>
              {!generatedImage && !isGenerating ? (
                <div className="aspect-video rounded-[2.5rem] border-2 border-dashed border-[#e8eadf] bg-white/50 flex flex-col items-center justify-center transition-colors">
                  <div className="w-20 h-20 rounded-full bg-[#f1f3ed] flex items-center justify-center mb-6">
                    <Sparkles className="w-10 h-10 opacity-20 olive-accent" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Aguardando Direção Criativa</h3>
                  <p className="text-sm opacity-50 max-w-xs text-center px-4">
                    Selecione suas preferências e crie uma composição de moda exclusiva para sua bolsa.
                  </p>
                </div>
              ) : isGenerating ? (
                <div className="relative aspect-video rounded-[2.5rem] overflow-hidden flex flex-col items-center justify-center space-y-8 animate-pulse border border-[#e8eadf] bg-white transition-colors">
                  <div className="absolute inset-0 knitted-pattern opacity-10"></div>
                  <div className="relative z-10 flex flex-col items-center">
                      <div className="w-24 h-24 relative mb-6">
                        <Loader2 className="w-full h-full animate-spin opacity-20 olive-accent" />
                        <ShoppingBag className="w-10 h-10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 olive-accent" />
                      </div>
                      <h3 className="text-2xl font-bold tracking-tight">Criando Cenário...</h3>
                      <div className="mt-4 flex flex-col items-center gap-2">
                        <p className="text-sm opacity-60 text-center px-6">Combinando A Bolsa com a Roupa da Modelo e o Cenário</p>
                        <div className="w-48 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-olive animate-progress-bar"></div>
                        </div>
                      </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in zoom-in duration-500">
                  <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-[3px] border-white">
                    <img 
                      src={generatedImage!} 
                      alt="Fashion Editorial" 
                      className="w-full h-auto object-cover transition-transform hover:scale-[1.01] duration-700"
                    />
                    
                    <div className="absolute bottom-6 right-6 flex flex-row gap-3">
                      <button 
                        onClick={downloadImage}
                        className="p-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl hover:bg-white text-[#2c2e2a] transition-all hover:scale-110 active:scale-95 group"
                        title="Baixar Imagem"
                      >
                        <Download className="w-6 h-6 group-hover:translate-y-0.5 transition-transform" />
                      </button>
                      <button 
                        onClick={handleGenerate}
                        className="p-4 bg-olive/90 backdrop-blur-md rounded-2xl shadow-xl hover:bg-olive text-white transition-all hover:scale-110 active:scale-95 group"
                        title="Novas Variações"
                      >
                        <RotateCcw className="w-6 h-6 group-hover:rotate-180 transition-transform duration-500" />
                      </button>
                    </div>
                  </div>

                  <div className="p-8 rounded-3xl border border-[#e8eadf] bg-white flex flex-col sm:flex-row items-center justify-between gap-6 transition-colors shadow-sm">
                    <div className="space-y-1 text-center sm:text-left">
                      <h4 className="font-bold">Colagem Finalizada</h4>
                      <p className="text-sm opacity-50">Sua peça em um contexto de editorial de luxo.</p>
                    </div>
                    <div className="flex flex-row gap-3">
                      <button 
                        onClick={() => setViewMode('iphone')}
                        className="px-6 py-3 bg-[#f1f3ed] text-olive rounded-xl font-bold text-sm hover:bg-[#e8eadf] transition-colors flex items-center gap-2"
                      >
                        <Smartphone className="w-4 h-4" /> Mockup
                      </button>
                      <button 
                        onClick={downloadImage}
                        className="px-6 py-3 bg-olive text-white rounded-xl font-bold text-sm shadow-md hover:bg-[#3d4434] transition-colors flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" /> Baixar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm flex items-center gap-3 animate-in shake duration-300">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
        </div>
      </main>

      <footer className="mt-20 py-12 px-8 border-t border-[#e8eadf] bg-white transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center text-center gap-4">
          <div className="text-[14px] font-medium opacity-60 tracking-wide">
            © 2025 Alexandre Nerdido
          </div>
        </div>
      </footer>
      
      <style>{`
        @keyframes progress-bar {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
        .animate-progress-bar {
          animation: progress-bar 4s ease-in-out infinite;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-in {
          animation-duration: 0.5s;
          animation-fill-mode: both;
        }
        .fade-in { animation-name: fadeIn; }
        .zoom-in { animation-name: zoomIn; }
        .shake { animation-name: shake; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};

export default App;