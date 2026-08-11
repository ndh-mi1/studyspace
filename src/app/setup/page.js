'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../lib/supabase/client';
import { backgrounds } from '../../data/backgrounds';
import { methods as defaultMethods } from '../../data/methods';
import { useStore } from '../../store/useStore';
import BackgroundLayer from '../../components/Background/BackgroundLayer';

export default function SetupWizard() {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const router = useRouter();
  
  const { 
    activeBackgroundId, 
    setActiveBackgroundId, 
    activeMethodId, 
    setActiveMethodId,
    customMethods,
  } = useStore();

  const methods = [...defaultMethods, ...(customMethods || [])];

  useEffect(() => {
    setMounted(true);
    if (!activeBackgroundId && backgrounds.length > 0) {
      setActiveBackgroundId(backgrounds[0].id);
    }
    if (!activeMethodId && defaultMethods.length > 0) {
      setActiveMethodId(defaultMethods[0].id);
    }
  }, [activeBackgroundId, activeMethodId, setActiveBackgroundId, setActiveMethodId]);

  if (!mounted) return null;

  const activeBg = backgrounds.find(b => b.id === activeBackgroundId) || backgrounds[0];
  const activeMethod = methods.find(m => m.id === activeMethodId) || defaultMethods[0];

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        window.location.href = '/space'; // Đã đăng nhập, vào thẳng không gian
      } else {
        window.location.href = '/login?next=/space'; // Chưa đăng nhập, bắt đăng nhập
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.push('/'); // "Trang chủ"
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-pixel">
      {/* Dynamic Background Preview */}
      <BackgroundLayer activeBackgroundId={activeBackgroundId} />
      
      {/* Dark overlay specifically for the setup screen to ensure contrast */}
      <div className="absolute inset-0 bg-charcoal/40 z-0" />

      <div className="w-full max-w-4xl z-10 animate-fade-up">
        {/* Pixel Window Frame */}
        <div className="pixel-window shadow-pixel-lg bg-surface border-4 border-outline rounded-sm flex flex-col">
          
          {/* Titlebar */}
          <div className="pixel-window-titlebar bg-outline px-3 py-2 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500 border border-outline shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.3)]"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-400 border border-outline shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.3)]"></div>
              <div className="w-3 h-3 rounded-full bg-green-500 border border-outline shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.3)]"></div>
            </div>
            <div className="mx-auto font-pixel text-xs text-ivory tracking-widest uppercase opacity-80">
              setup_wizard.exe
            </div>
          </div>

          {/* Window Body */}
          <div className="pixel-window-body bg-cream flex flex-col relative p-6 md:p-10 border-t-2 border-ivory">
            
            {/* Progress Tabs */}
            <div className="flex gap-2 mb-8 border-b-2 border-outline pb-px -mx-6 md:-mx-10 px-6 md:px-10">
              <button 
                className={`pixel-tab px-4 py-2 font-pixel text-sm uppercase transition-colors ${step >= 1 ? 'bg-mint text-outline border-2 border-outline border-b-0 rounded-t-sm' : 'bg-surface text-ivory/60 border-2 border-outline border-b-0 rounded-t-sm'}`}
                onClick={() => setStep(1)}
              >
                01 Không gian
              </button>
              <button 
                className={`pixel-tab px-4 py-2 font-pixel text-sm uppercase transition-colors ${step >= 2 ? 'bg-mint text-outline border-2 border-outline border-b-0 rounded-t-sm' : 'bg-surface text-ivory/60 border-2 border-outline border-b-0 rounded-t-sm'}`}
                onClick={() => setStep(2)}
              >
                02 Phương pháp
              </button>
              <button 
                className={`pixel-tab px-4 py-2 font-pixel text-sm uppercase transition-colors ${step >= 3 ? 'bg-mint text-outline border-2 border-outline border-b-0 rounded-t-sm' : 'bg-surface text-ivory/60 border-2 border-outline border-b-0 rounded-t-sm'}`}
                onClick={() => setStep(3)}
              >
                03 Sẵn sàng
              </button>
            </div>

            {/* Step Content Area */}
            <div className="min-h-[400px]">
              
              {/* STEP 1: Backgrounds */}
              {step === 1 && (
                <div className="animate-fade-in">
                  <div className="mb-6">
                    <h2 className="font-pixel text-2xl text-outline mb-2">Thiết lập không gian</h2>
                    <p className="text-outline/70">Chọn môi trường lý tưởng để bạn đắm chìm.</p>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {backgrounds.map((bg, idx) => {
                      const isSelected = activeBackgroundId === bg.id;
                      return (
                        <div 
                          key={bg.id}
                          onClick={() => setActiveBackgroundId(bg.id)}
                          className={`cursor-pointer group transition-transform hover:-translate-y-1 stagger-${(idx % 5) + 1}`}
                        >
                          <div className={`relative aspect-video rounded-sm border-4 overflow-hidden mb-3 transition-colors ${isSelected ? 'border-mint shadow-pixel-sm' : 'border-outline shadow-pixel'}`}>
                            {bg.type === 'solid' ? (
                              <div className="w-full h-full" style={{ backgroundColor: bg.url }} />
                            ) : bg.type === 'video' ? (
                              <video src={bg.thumbnail || bg.url} muted autoPlay loop playsInline className="w-full h-full object-cover" />
                            ) : (
                              <img src={bg.thumbnail || bg.url} alt={bg.name} className="w-full h-full object-cover" />
                            )}
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-6 h-6 bg-mint border-2 border-outline rounded-sm flex items-center justify-center font-pixel text-outline text-xs">
                                ✓
                              </div>
                            )}
                          </div>
                          <h3 className={`font-pixel text-center transition-colors ${isSelected ? 'text-mint' : 'text-outline group-hover:text-mint/80'}`}>
                            {bg.name}
                          </h3>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: Methods */}
              {step === 2 && (
                <div className="animate-fade-in">
                  <div className="mb-6">
                    <h2 className="font-pixel text-2xl text-outline mb-2">Phương pháp tập trung</h2>
                    <p className="text-outline/70">Nhịp độ làm việc quyết định hiệu suất.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {methods.map((method, idx) => {
                      const isSelected = activeMethodId === method.id;
                      return (
                        <div 
                          key={method.id}
                          onClick={() => setActiveMethodId(method.id)}
                          className={`pixel-panel cursor-pointer p-5 transition-all hover:-translate-y-1 stagger-${(idx % 5) + 1} ${isSelected ? 'ring-4 ring-mint shadow-pixel-sm bg-parchment' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                              <span className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">
                                {method.id === 'pomodoro' ? '🍅' : method.id === '52-17' ? '⚡' : '🌊'}
                              </span>
                              <h3 className="font-pixel text-lg text-outline">{method.name}</h3>
                            </div>
                            <div className="pixel-badge px-2 py-1 bg-outline text-mint font-pixel text-[10px] rounded-sm">
                              {method.type === 'timer' 
                                ? `${method.workMinutes}w / ${method.breakMinutes}b`
                                : '∞ Flow'}
                            </div>
                          </div>
                          <p className="text-sm text-outline/80 leading-relaxed ml-11">
                            {method.description}
                          </p>
                          {isSelected && (
                            <div className="mt-4 flex justify-end">
                              <span className="font-pixel text-mint text-sm">Đã chọn ✓</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: Ready */}
              {step === 3 && (
                <div className="animate-fade-in h-full flex flex-col items-center justify-center py-10">
                  <div className="w-24 h-24 bg-mint border-4 border-outline rounded-full shadow-pixel flex items-center justify-center mb-8 mx-auto animate-bounce">
                    <span className="font-pixel text-4xl text-outline">✓</span>
                  </div>
                  
                  <h2 className="font-pixel text-3xl text-outline mb-8 text-center">Đã sẵn sàng.</h2>
                  
                  <div className="pixel-inset bg-surface border-4 border-outline p-6 rounded-sm w-full max-w-md shadow-[inset_3px_3px_0_rgba(0,0,0,0.2)]">
                    <div className="flex justify-between border-b-2 border-outline border-dotted pb-3 mb-3">
                      <span className="font-pixel text-ivory/70 uppercase text-sm">Không gian:</span>
                      <span className="font-pixel text-mint">{activeBg?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-pixel text-ivory/70 uppercase text-sm">Phương pháp:</span>
                      <span className="font-pixel text-mint">{activeMethod?.name}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Navigation Footer */}
            <div className="mt-8 pt-6 border-t-4 border-outline border-dotted flex justify-between items-center">
              <button 
                onClick={handleBack}
                className="pixel-btn-dark px-6 py-3 font-pixel uppercase text-sm shadow-pixel hover:shadow-pixel-sm active:translate-y-1 transition-all bg-surface text-ivory border-2 border-outline"
              >
                {step === 1 ? '← Trang chủ' : '← Quay lại'}
              </button>
              
              <button 
                onClick={handleNext}
                className="pixel-btn-mint px-6 py-3 font-pixel uppercase text-sm shadow-pixel hover:shadow-pixel-sm active:translate-y-1 transition-all bg-mint text-outline border-2 border-outline"
              >
                {step === 3 ? 'Vào không gian →' : 'Tiếp tục →'}
              </button>
            </div>
            
          </div>
        </div>
      </div>
      
      {/* CRT Scanline Overlay */}
      <div className="crt-overlay pointer-events-none absolute inset-0 z-50"></div>
    </div>
  );
}
