
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GeminiService } from './services/geminiService';
import { CAMPAIGN_DEFAULTS, Logo } from './constants';
import AssetPreview, { CreativeStyle } from './components/AssetPreview';
import ShopSection from './components/ShopSection';

type VideoAnimationStyle = 'fade' | 'slide' | 'stagger';
type AuthMode = 'login' | 'signup' | null;
type AuthStep = 'phone' | 'otp' | 'success';

const App: React.FC = () => {
  const [loadingStatics, setLoadingStatics] = useState(false);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [staticAssets, setStaticAssets] = useState<{ url: string; style: CreativeStyle }[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoAnimation, setVideoAnimation] = useState<VideoAnimationStyle>('stagger');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  
  // Auth Flow State
  const [authStep, setAuthStep] = useState<AuthStep>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const otpRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  // Cart State
  const [cartCount, setCartCount] = useState(0);
  const [cartAnimate, setCartAnimate] = useState(false);

  const checkApiKey = useCallback(async () => {
    // @ts-ignore
    if (window.aistudio?.hasSelectedApiKey) {
       // @ts-ignore
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    } else {
      setHasApiKey(true);
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const handleAddToCart = useCallback(() => {
    setCartCount(prev => prev + 1);
    setCartAnimate(true);
    setTimeout(() => setCartAnimate(false), 500);
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    if (window.aistudio?.openSelectKey) {
       // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleDownloadStatic = (url: string, style: CreativeStyle) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `LifeGuru_${style.toUpperCase()}_Creative_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadVideo = () => {
    if (!videoUrl) return;
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `LifeGuru_Campaign_Video_${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateCampaign = async () => {
    setError(null);
    const gemini = new GeminiService();
    
    // 1. Generate Statics
    setLoadingStatics(true);
    try {
      const styles: CreativeStyle[] = ['traditional', 'modern', 'minimalist', 'vintage', 'cinematic'];
      const prompts = [
        "Ancient stone carvings of Maha Mrityunjaya temple with glowing oil lamps and marigold flowers, vibrant orange tones.",
        "Abstract divine light beams descending into a sacred copper vessel with holy water and tulsi leaves, modern high-key lighting.",
        "A single, perfectly symmetrical white lotus flower floating on dark sacred water, gold accents, very clean and spacious composition.",
        "A nostalgic, grainy, sepia-toned archival photograph of a temple courtyard in Kashi, warm aged paper texture, heritage feel.",
        "Dramatic, moody lighting with deep shadows, a golden Trishul silhouette against a majestic sunset over the Ganges, epic cinematic feel."
      ];

      const generatedImages = await Promise.all(
        prompts.map((prompt, i) => gemini.generateStaticImage(prompt, styles[i]))
      );
      setStaticAssets(generatedImages.map((url, i) => ({ url, style: styles[i] })));
    } catch (err: any) {
      handleApiError(err);
    } finally {
      setLoadingStatics(false);
    }

    // 2. Generate Video
    if (!videoUrl) {
      setLoadingVideo(true);
      try {
        const videoResult = await gemini.generateDevotionalVideo(
          "A slow pan across a serene temple altar in Kashi, golden light illuminating sacred rituals, flower petals falling in slow motion, spiritual healing atmosphere."
        );
        setVideoUrl(videoResult);
      } catch (err: any) {
        handleApiError(err);
      } finally {
        setLoadingVideo(false);
      }
    }
  };

  const handleApiError = (err: any) => {
    if (err.message === "API_KEY_EXPIRED") {
      setError("Your API key session has expired or is invalid. Please select it again.");
      setHasApiKey(false);
      handleSelectKey();
    } else {
      setError(err.message || "Failed to generate creatives. Please try again.");
    }
  };

  const getAnimationClass = (index: number) => {
    if (videoAnimation === 'fade') return 'animate-fade opacity-0';
    if (videoAnimation === 'slide') return 'animate-slide opacity-0';
    if (videoAnimation === 'stagger') {
      const delayClasses = ['delay-100', 'delay-200', 'delay-300', 'delay-400', 'delay-500'];
      return `animate-slide opacity-0 ${delayClasses[index] || ''}`;
    }
    return '';
  };

  // Auth Flow Handlers
  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) return;
    setIsVerifying(true);
    // Simulate sending OTP
    setTimeout(() => {
      setIsVerifying(false);
      setAuthStep('otp');
    }, 1200);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next
    if (value && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const verifyOtp = () => {
    if (otp.join('').length < 4) return;
    setIsVerifying(true);
    // Simulate verification
    setTimeout(() => {
      setIsVerifying(false);
      setAuthStep('success');
      setTimeout(() => {
        setIsLoggedIn(true);
        setAuthMode(null);
        setAuthStep('phone');
        setOtp(['', '', '', '']);
        setPhoneNumber('');
      }, 1500);
    }, 1500);
  };

  useEffect(() => {
    if (otp.join('').length === 4 && authStep === 'otp') {
      verifyOtp();
    }
  }, [otp]);

  return (
    <div className="min-h-screen bg-[#FFFAF0] pb-20">
      {/* Auth Modal Overlay */}
      {authMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setAuthMode(null)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] p-10 shadow-2xl animate-slide overflow-hidden border border-saffron/10">
            <button 
              onClick={() => setAuthMode(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors z-10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            {/* Step 1: Phone Number */}
            {authStep === 'phone' && (
              <div className="animate-fade">
                <div className="text-center mb-8">
                  <div className="flex justify-center mb-4"><Logo /></div>
                  <h2 className="text-3xl font-marcellus font-bold text-[#8B0000]">
                    Log In
                  </h2>
                  <p className="text-gray-500 mt-2">
                    Enter your phone number to continue
                  </p>
                </div>
                <form onSubmit={handlePhoneSubmit} className="space-y-6">
                  <div className="relative">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-gray-400 border-r pr-3">+91</span>
                    <input 
                      type="tel" 
                      placeholder="98765 43210" 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      required 
                      className="w-full pl-20 pr-5 py-4 rounded-xl border border-gray-100 focus:border-saffron focus:ring-4 focus:ring-saffron/5 outline-none transition-all text-lg font-medium tracking-wider" 
                    />
                  </div>
                  <button 
                    disabled={phoneNumber.length < 10 || isVerifying}
                    className={`w-full gradient-saffron text-white py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-3 ${phoneNumber.length < 10 ? 'opacity-50 grayscale' : ''}`}
                  >
                    {isVerifying ? (
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : 'Send OTP'}
                  </button>
                  <p className="text-center text-[10px] text-gray-400 uppercase tracking-widest leading-loose px-4">
                    By continuing, you agree to LifeGuru's <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
                  </p>
                </form>
              </div>
            )}

            {/* Step 2: OTP Entry */}
            {authStep === 'otp' && (
              <div className="animate-slide">
                <div className="text-center mb-8">
                  <button onClick={() => setAuthStep('phone')} className="flex items-center gap-1 text-xs font-bold text-saffron uppercase tracking-widest mb-4 hover:opacity-70 transition-opacity">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    Back
                  </button>
                  <h2 className="text-3xl font-marcellus font-bold text-[#8B0000]">Verify OTP</h2>
                  <p className="text-gray-500 mt-2">Sent to +91 {phoneNumber.slice(0, 5)} {phoneNumber.slice(5)}</p>
                </div>
                
                <div className="flex justify-between gap-3 mb-8">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={otpRefs[idx]}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`w-16 h-20 text-center text-3xl font-bold rounded-2xl border-2 transition-all outline-none ${
                        digit ? 'border-saffron bg-saffron/5 scale-105' : 'border-gray-100 focus:border-saffron/30'
                      }`}
                    />
                  ))}
                </div>

                <div className="text-center space-y-4">
                   {isVerifying && (
                      <div className="flex items-center justify-center gap-3 text-saffron font-bold animate-pulse">
                        <div className="w-4 h-4 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin"></div>
                        Verifying...
                      </div>
                   )}
                   <p className="text-sm text-gray-400">
                     Didn't receive code? <button className="text-saffron font-bold hover:underline">Resend</button>
                   </p>
                </div>
              </div>
            )}

            {/* Step 3: Success Animation */}
            {authStep === 'success' && (
              <div className="flex flex-col items-center justify-center py-10 animate-fade">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-2xl shadow-green-200 animate-bounce">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mt-8">Verified Successfully</h3>
                <p className="text-gray-500 mt-2">Welcome to LifeGuru Studio</p>
              </div>
            )}
          </div>
        </div>
      )}

      <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm">
        <Logo />
        <div className="flex gap-4 items-center">
          {/* Cart Icon with Bump Animation */}
          <div className={`relative group cursor-pointer mr-2 transition-transform duration-300 ${cartAnimate ? 'scale-125' : 'scale-100'}`}>
            <svg className="w-6 h-6 text-gray-600 group-hover:text-saffron transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            <span className={`absolute -top-1 -right-1 bg-[#8B0000] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center transition-all ${cartCount > 0 ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
              {cartCount}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsLoggedIn(false)}
                  className="text-xs font-bold text-gray-400 hover:text-[#8B0000] transition-colors uppercase tracking-widest"
                >
                  Logout
                </button>
                <div className="w-10 h-10 rounded-full border-2 border-saffron/20 p-0.5 group cursor-pointer hover:border-saffron transition-all">
                  <div className="w-full h-full rounded-full bg-saffron/10 flex items-center justify-center text-saffron font-bold">
                    U
                  </div>
                </div>
              </div>
            ) : (
              <>
                <button 
                  onClick={() => setAuthMode('login')}
                  className="px-6 py-2 rounded-full font-semibold text-gray-600 hover:text-saffron transition-all"
                >
                  Login
                </button>
                <button 
                  onClick={() => { setAuthMode('signup'); setAuthStep('phone'); }}
                  className="px-6 py-2 rounded-full font-bold border-2 border-saffron text-saffron hover:bg-saffron hover:text-white transition-all shadow-sm hover:shadow-md"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          <div className="h-6 w-[1px] bg-gray-200 mx-2 hidden md:block"></div>

          {!hasApiKey && (
            <button 
              onClick={handleSelectKey}
              className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold border border-red-100"
            >
              Select API Key
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-10">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-6xl font-marcellus font-bold text-[#8B0000] mb-4">
            Creative Studio
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            High-conversion ad sets and sacred offerings for the <b>Sarva Rog Nivaran Chadhava</b>.
          </p>
        </header>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-center animate-bounce">
            {error}
          </div>
        )}

        <div className="space-y-32">
          {/* Statics Section Loader/Content */}
          <section>
            {loadingStatics ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white/50 rounded-[3rem] border border-saffron/5 shadow-inner animate-fade">
                <div className="relative mb-8">
                  {/* Pulsing Sacred Lotus Icon */}
                  <svg className="w-24 h-24 text-saffron animate-pulse" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12,22C12,22 17,18.5 17,13C17,10.24 14.76,8 12,8C9.24,8 7,10.24 7,13C7,18.5 12,22 12,22M12,2C12,2 17,5.5 17,11C17,13.76 14.76,16 12,16C9.24,16 7,13.76 7,11C7,5.5 12,2 12,2Z" />
                    <circle cx="12" cy="12" r="2" className="animate-ping opacity-75" />
                  </svg>
                  <div className="absolute inset-0 bg-saffron/10 rounded-full blur-xl animate-pulse"></div>
                </div>
                <h3 className="text-2xl font-marcellus font-bold text-[#8B0000] mb-2">Painting Sacred Visions</h3>
                <p className="text-gray-500 italic">"Our AI artisans are crafting your traditional ad set..."</p>
              </div>
            ) : staticAssets.length > 0 && (
              <div className="animate-fade">
                <div className="flex items-center justify-between mb-10 border-b border-saffron/20 pb-4">
                  <h2 className="text-3xl font-marcellus font-bold text-[#8B0000]">Ad Variations (1:1)</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {staticAssets.map((asset, idx) => (
                    <div key={idx} className="group transform transition-all duration-500 hover:-translate-y-2">
                      <AssetPreview imageUrl={asset.url} style={asset.style} />
                      <div className="mt-4 flex justify-between items-center opacity-60 group-hover:opacity-100 transition-opacity px-2">
                         <span className="text-xs font-bold text-saffron uppercase tracking-[0.2em]">{asset.style} style</span>
                         <button 
                           onClick={() => handleDownloadStatic(asset.url, asset.style)}
                           className="text-gray-800 font-bold text-xs hover:text-saffron transition-colors flex items-center gap-1 cursor-pointer"
                         >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            DOWNLOAD
                         </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Video Section Loader/Content */}
          <section>
            {loadingVideo ? (
              <div className="flex flex-col items-center justify-center py-20 bg-[#8B0000]/5 rounded-[3rem] border border-[#8B0000]/10 shadow-inner animate-fade">
                <div className="relative mb-8">
                  {/* Rotating Dharma Chakra Icon */}
                  <svg className="w-24 h-24 text-[#8B0000] animate-spin duration-[4000ms]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="3" />
                    <line x1="12" y1="3" x2="12" y2="21" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
                    <line x1="5.6" y1="18.4" x2="18.4" y2="5.6" />
                  </svg>
                  <div className="absolute inset-0 bg-[#8B0000]/10 rounded-full blur-xl animate-pulse"></div>
                </div>
                <h3 className="text-2xl font-marcellus font-bold text-[#8B0000] mb-2">Weaving Divine Motion</h3>
                <p className="text-gray-500 italic">"Veo is rendering the cinematic 9:16 devotional video..."</p>
                <div className="mt-8 flex gap-2">
                   {[1,2,3].map(i => <div key={i} className={`w-2 h-2 rounded-full bg-[#8B0000] animate-bounce delay-${i}00`}></div>)}
                </div>
              </div>
            ) : videoUrl && (
              <div className="bg-white rounded-[3rem] p-12 shadow-xl border border-saffron/10 animate-fade">
                <div className="flex flex-col lg:flex-row gap-12 items-start">
                    <div className="flex-1 space-y-8">
                        <div>
                          <div className="inline-block px-4 py-1 rounded-full bg-saffron/10 text-saffron font-bold text-xs uppercase tracking-widest mb-2">Premium Video</div>
                          <h2 className="text-4xl font-marcellus font-bold text-[#8B0000]">Cinematic Motion Ad</h2>
                        </div>
                        
                        <div className="space-y-4">
                          <label className="text-sm font-bold text-gray-500 uppercase tracking-widest">Animation Style</label>
                          <div className="grid grid-cols-3 gap-3">
                            {(['fade', 'slide', 'stagger'] as VideoAnimationStyle[]).map((style) => (
                              <button
                                key={style}
                                onClick={() => setVideoAnimation(style)}
                                className={`px-4 py-3 rounded-xl border-2 transition-all font-bold text-sm capitalize ${
                                  videoAnimation === style 
                                    ? 'border-saffron bg-saffron/5 text-saffron shadow-md' 
                                    : 'border-gray-100 text-gray-400 hover:border-gray-200'
                                }`}
                              >
                                {style === 'stagger' ? 'Staggered' : `${style} In`}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                          <button 
                            onClick={handleDownloadVideo}
                            className="flex items-center gap-2 bg-[#8B0000] text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-all"
                          >
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                             Download Video
                          </button>
                        </div>
                    </div>
                    
                    <div className="mx-auto lg:mx-0 max-w-[320px] w-full bg-black rounded-[2.5rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] relative border-[12px] border-gray-900 aspect-[9/16]">
                      <video 
                        key={videoAnimation}
                        src={videoUrl} 
                        controls 
                        autoPlay 
                        loop 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between overflow-hidden">
                        <div className={`scale-75 origin-top-left bg-white/90 p-2 rounded-full shadow-lg inline-block w-fit ${getAnimationClass(0)}`}>
                           <Logo />
                        </div>
                        <div className="space-y-4">
                          <div className={`bg-[#FF9933] text-white p-4 rounded-xl shadow-lg transform -rotate-1 border border-white/20 ${getAnimationClass(1)}`}>
                            <p className="text-2xl font-bold font-devanagari">22 Jan 2026</p>
                          </div>
                          <div className={`bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/40 ${getAnimationClass(2)}`}>
                             <p className="text-gray-900 font-bold text-sm">Sarva Rog Nivaran</p>
                             <div className="flex justify-between items-center mt-1">
                                <p className="text-saffron font-black text-xl">Rs. 51</p>
                                <div className="bg-saffron text-[10px] text-white px-2 py-0.5 rounded font-bold">BOOK NOW</div>
                             </div>
                          </div>
                        </div>
                      </div>
                    </div>
                 </div>
              </div>
            )}
          </section>

          {/* Shopping Section Integration */}
          <ShopSection onAddToCart={handleAddToCart} />
          
          {!loadingStatics && !loadingVideo && staticAssets.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[3rem] border-4 border-dashed border-saffron/10 shadow-inner">
              <h3 className="text-3xl font-marcellus font-bold text-gray-800 mb-3 text-center">Ready to Launch Your Campaign?</h3>
              <p className="text-gray-500 mb-10 text-center max-w-lg px-6">
                Generate a complete creative suite for your Chadhava.
              </p>
              <button 
                onClick={generateCampaign}
                className="gradient-saffron text-white px-12 py-4 rounded-full font-bold text-lg shadow-xl transition-all hover:scale-105 active:scale-95"
              >
                Launch AI Studio
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-32 border-t border-gray-100 py-12 text-center">
         <div className="flex justify-center mb-6 opacity-40"><Logo /></div>
         <p className="text-sm text-gray-400 font-medium">LifeGuru Creative Studio v2.0 &bull; Divine Offerings & AI Artistry</p>
      </footer>
    </div>
  );
};

export default App;
