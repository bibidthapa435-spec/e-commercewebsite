import React, { useState, useEffect } from 'react';
import { X, Check, Landmark, ShieldCheck, QrCode, Smartphone, CreditCard, ArrowRight, Printer, RefreshCw } from 'lucide-react';
import { CartItem } from '../types';

interface EsewaCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onPaymentSuccess: () => void;
  userEmail?: string | null;
}

export default function EsewaCheckoutModal({
  isOpen,
  onClose,
  cartItems,
  onPaymentSuccess,
  userEmail
}: EsewaCheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'login'>('qr');
  const [esewaId, setEsewaId] = useState('');
  const [esewaPin, setEsewaPin] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp' | 'processing' | 'success'>('details');
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [transactionId, setTransactionId] = useState('');

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const delivery = subtotal > 1500 ? 0 : (subtotal === 0 ? 0 : 20);
  const total = subtotal + delivery;

  // Generate a random transaction ID and write to Supabase upon success
  useEffect(() => {
    if (step === 'success') {
      const randomId = 'TXN-' + Math.floor(100000 + Math.random() * 900000) + '-' + Date.now().toString().slice(-4);
      setTransactionId(randomId);

      if (userEmail) {
        import('../lib/supabase').then(({ createOrder }) => {
          createOrder({
            transaction_id: randomId,
            user_email: userEmail,
            items: cartItems,
            total_amount: total,
            payment_method: paymentMethod === 'qr' ? 'eSewa Scan QR' : `eSewa Wallet ID (${esewaId})`,
            status: 'completed'
          }).then((res) => {
            if (res) {
              console.log('Order successfully recorded in Supabase walkin_orders!');
            }
          });
        }).catch((err) => {
          console.error('Failed to save order to Supabase:', err);
        });
      }
    }
  }, [step]);

  // Simulate QR Code scanning countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && paymentMethod === 'qr' && step === 'details') {
      setSecondsLeft(15);
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setStep('processing');
            setTimeout(() => {
              setStep('success');
            }, 1500);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, paymentMethod, step]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!esewaId || !esewaPin) return;
    setStep('otp');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;
    setStep('processing');
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };

  const handleComplete = () => {
    onPaymentSuccess();
    onClose();
    setStep('details');
    setEsewaId('');
    setEsewaPin('');
    setOtp('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop */}
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0d14]/75 backdrop-blur-sm transition-opacity" 
          aria-hidden="true" 
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal Container */}
        <div className="inline-block align-middle bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full border border-emerald-100 animate-scale-in">
          
          {/* Header */}
          <div className="bg-[#60b246] px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <svg className="w-8 h-8 fill-white drop-shadow" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" fill="white" />
                <path d="M50 25C36 25 30 35 30 50C30 65 36 75 50 75C64 75 70 65 70 50C70 35 64 25 50 25ZM55 58C55 60 52 62 48 62C42 62 38 58 38 50C38 42 42 38 48 38C52 38 55 40 55 42V45H47V47H55V50H44V52H55V58Z" fill="#60b246" />
              </svg>
              <div>
                <h3 className="font-display text-lg font-black tracking-tight leading-tight">
                  eSewa Checkout
                </h3>
                <p className="text-[10px] text-emerald-100 font-medium tracking-wide">
                  SECURE DIGITAL PAYMENT SYSTEM
                </p>
              </div>
            </div>
            {step !== 'processing' && step !== 'success' && (
              <button
                onClick={onClose}
                className="p-1.5 bg-white/20 hover:bg-white/35 rounded-full transition-colors text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-6">
            
            {/* Step 1: Details / Payment Selector */}
            {step === 'details' && (
              <div className="space-y-6">
                
                {/* Total cost card */}
                <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-[#8e95a5] font-bold uppercase tracking-wider block">
                      Amount to Pay
                    </span>
                    <span className="font-display text-lg font-bold text-[#0a0d14]">
                      WALKIN. Store Purchase
                    </span>
                  </div>
                  <span className="font-display text-2xl font-black text-[#60b246]">
                    ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                {/* Tabs selection */}
                <div className="grid grid-cols-2 gap-2 bg-[#f1f3f7] p-1 rounded-full text-xs font-semibold">
                  <button
                    onClick={() => setPaymentMethod('qr')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-full transition-all ${
                      paymentMethod === 'qr'
                        ? 'bg-[#60b246] text-white shadow'
                        : 'text-[#555a64] hover:text-[#0a0d14]'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Scan QR Code</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('login')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-full transition-all ${
                      paymentMethod === 'login'
                        ? 'bg-[#60b246] text-white shadow'
                        : 'text-[#555a64] hover:text-[#0a0d14]'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>eSewa Wallet ID</span>
                  </button>
                </div>

                {/* QR Method */}
                {paymentMethod === 'qr' ? (
                  <div className="flex flex-col items-center justify-center py-4 space-y-4 text-center">
                    <p className="text-xs text-[#555a64] max-w-xs">
                      Open your eSewa app on your mobile and scan the generated QR code below to make immediate payment.
                    </p>
                    
                    {/* Simulated eSewa QR Graphic */}
                    <div className="relative p-4 bg-white border border-slate-200 rounded-3xl shadow-md group">
                      <div className="w-48 h-48 flex items-center justify-center relative bg-emerald-50 rounded-2xl overflow-hidden">
                        {/* Fake barcode structure with SVG patterns */}
                        <svg className="w-36 h-36 opacity-90" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect width="100" height="100" fill="transparent" />
                          {/* Outer QR markers */}
                          <rect x="5" y="5" width="25" height="25" stroke="#0a0d14" strokeWidth="6" fill="transparent" />
                          <rect x="11" y="11" width="13" height="13" fill="#60b246" />
                          
                          <rect x="70" y="5" width="25" height="25" stroke="#0a0d14" strokeWidth="6" fill="transparent" />
                          <rect x="76" y="11" width="13" height="13" fill="#60b246" />
                          
                          <rect x="5" y="70" width="25" height="25" stroke="#0a0d14" strokeWidth="6" fill="transparent" />
                          <rect x="11" y="76" width="13" height="13" fill="#60b246" />
                          
                          {/* Central logo patch */}
                          <rect x="42" y="42" width="16" height="16" rx="3" fill="#60b246" />
                          <path d="M47 50C47 48.5 48 47.5 49.5 47.5C51 47.5 52 48.5 52 50C52 51.5 51 52.5 49.5 52.5C48 52.5 47 51.5 47 50Z" fill="white" />
                          
                          {/* Randomized pixel code grids */}
                          <path d="M40 10h10v5h-10zm10 15h15v5h-15zM45 5h15v5h-15zm25 30h10v5h-10zm-15 10h15v5h-15zm-25 15h15v5h-15zm55 5h10v5h-10zm-35 15h15v5h-15zm10 10h15v5h-15z" fill="#0a0d14" />
                          <path d="M5 40h10v5H5zm20 15h5v10h-5zm10-15h5v10h-5zm45-5h10v5H80zm5 20h10v5H85zm-25 15h5v10h-5zm10-10h5v10h-5zm10 15h5v5h-5z" fill="#60b246" />
                        </svg>

                        {/* Scanner sweep line */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-[#60b246] opacity-70 animate-bounce" style={{ animationDuration: '3.5s' }} />
                      </div>

                      {/* eSewa central logo overlay */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2 py-1 rounded-md shadow border border-slate-100 flex items-center space-x-0.5">
                        <span className="font-display font-bold text-[10px] text-[#60b246]">eSewa</span>
                      </div>
                    </div>

                    {/* QR scanner active alert */}
                    <div className="flex items-center space-x-2 text-xs font-semibold text-[#555a64] bg-slate-50 border border-slate-100 px-4 py-2 rounded-full">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span>Waiting for scan... (Simulated in {secondsLeft}s)</span>
                    </div>
                  </div>
                ) : (
                  /* Login wallet details form */
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0a0d14] uppercase tracking-wider mb-2">
                        eSewa ID (Mobile Number)
                      </label>
                      <input
                        type="tel"
                        required
                        pattern="9[78]\d{8}"
                        placeholder="e.g. 98XXXXXXXX"
                        value={esewaId}
                        onChange={(e) => setEsewaId(e.target.value)}
                        className="w-full bg-[#f1f3f7] text-[#0a0d14] text-sm rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#60b246]/20 border border-transparent focus:bg-white focus:border-[#60b246]/30 transition-all font-mono"
                      />
                      <span className="text-[10px] text-[#8e95a5] mt-1 block">Must be a valid 10-digit Nepali mobile number.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0a0d14] uppercase tracking-wider mb-2">
                        eSewa MPIN / Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Enter 4-digit PIN or password"
                        value={esewaPin}
                        onChange={(e) => setEsewaPin(e.target.value)}
                        className="w-full bg-[#f1f3f7] text-[#0a0d14] text-sm rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#60b246]/20 border border-transparent focus:bg-white focus:border-[#60b246]/30 transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#60b246] hover:bg-[#509939] text-white font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-98 transition-all duration-200 mt-4 text-sm"
                    >
                      <span>Proceed to Pay</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Step 2: Simulated OTP */}
            {step === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div className="text-center space-y-2">
                  <h4 className="font-display font-bold text-lg text-[#0a0d14]">
                    Enter Verification Code
                  </h4>
                  <p className="text-xs text-[#555a64] max-w-xs mx-auto">
                    A 6-digit One Time Password (OTP) has been sent to <span className="font-bold font-mono text-[#0a0d14]">{esewaId}</span>. Enter it below to confirm payment.
                  </p>
                </div>

                <div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    pattern="\d{6}"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#f1f3f7] text-[#0a0d14] text-center tracking-[1em] text-lg font-bold rounded-xl py-3.5 px-4 focus:outline-none focus:ring-2 focus:ring-[#60b246]/20 border border-transparent focus:bg-white focus:border-[#60b246]/30 transition-all font-mono"
                  />
                  <span className="text-[10px] text-[#8e95a5] text-center mt-2 block">Tip: Enter any 6 digits for this simulation.</span>
                </div>

                <div className="space-y-3">
                  <button
                    type="submit"
                    className="w-full bg-[#60b246] hover:bg-[#509939] text-white font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 active:scale-98 transition-all duration-200 text-sm"
                  >
                    <span>Verify & Pay Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="w-full text-center text-xs text-[#8e95a5] hover:text-[#0a0d14] font-semibold py-2"
                  >
                    Go Back
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Processing loading spinner */}
            {step === 'processing' && (
              <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center">
                <div className="animate-spin text-[#60b246] p-4 bg-emerald-50 rounded-full border-2 border-dashed border-[#60b246]">
                  <RefreshCw className="w-10 h-10" />
                </div>
                <h4 className="font-display font-bold text-[#0a0d14] text-lg">
                  Authenticating Transaction
                </h4>
                <p className="text-xs text-[#8e95a5] max-w-xs">
                  Please do not close this window or refresh. We are processing your request with eSewa servers securely.
                </p>
              </div>
            )}

            {/* Step 4: Success confirmation screen */}
            {step === 'success' && (
              <div className="space-y-6 py-4">
                <div className="flex flex-col items-center justify-center text-center space-y-3.5">
                  <div className="p-4 bg-emerald-100 text-[#60b246] rounded-full shadow-inner animate-scale-in">
                    <Check className="w-12 h-12 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-2xl text-[#60b246] tracking-tight">
                      Payment Successful!
                    </h4>
                    <p className="text-xs text-[#8e95a5] mt-1">
                      Thank you for your order on WALKIN.
                    </p>
                  </div>
                </div>

                {/* Simulated payment invoice receipt */}
                <div className="bg-[#f8fafc] rounded-2xl p-5 border border-slate-100 text-xs space-y-3.5 font-mono">
                  <div className="flex justify-between border-b border-dashed border-slate-200 pb-2.5">
                    <span className="text-[#8e95a5] font-sans font-semibold">Transaction ID</span>
                    <span className="text-[#0a0d14] font-bold">{transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8e95a5] font-sans font-semibold">Merchant</span>
                    <span className="text-[#0a0d14] font-bold">WALKIN. Gadget Store</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8e95a5] font-sans font-semibold">Payment Via</span>
                    <span className="text-[#0a0d14] font-bold">eSewa Wallet</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-2.5 text-sm">
                    <span className="text-[#0a0d14] font-sans font-extrabold">Amount Paid</span>
                    <span className="text-[#60b246] font-black">${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="flex items-center justify-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 py-3 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Invoice</span>
                  </button>
                  <button
                    onClick={handleComplete}
                    className="bg-[#60b246] hover:bg-[#509939] text-white py-3 rounded-xl text-xs font-semibold text-center hover:shadow-md transition-all"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}

            {/* Bottom secure layout */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10px] text-[#8e95a5] font-medium">
              <ShieldCheck className="w-4 h-4 text-[#60b246]" />
              <span>128-bit SSL Secure encryption. Verified by eSewa Nepal.</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
