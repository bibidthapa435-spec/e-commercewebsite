import { useState, useEffect } from 'react';
import { Product } from '../types';
import { X, Plus, Minus, ShoppingBag, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  // Reset quantity when modal product changes
  useEffect(() => {
    setQuantity(1);
  }, [product]);

  if (!product) return null;

  // Custom detailed specs based on product
  const getProductSpecs = (prodId: string) => {
    switch (prodId) {
      case 'macbook-air-m3':
        return ['Apple M3 chip with 8-core CPU & 10-core GPU', '8GB Unified Memory', '256GB superfast SSD storage', '13.6" Liquid Retina display with True Tone', 'Built-in 1080p FaceTime HD camera'];
      case 'asus-rog-zephyrus':
        return ['AMD Ryzen 9 8945HS processor', 'NVIDIA GeForce RTX 4060 graphics', '16GB LPDDR5X RAM', '1TB PCIe 4.0 NVMe SSD', '14" 3K 120Hz OLED ROG Nebula display'];
      case 'dell-xps-13':
        return ['13th Gen Intel Core i7-1360P', 'Intel Iris Xe graphics', '16GB LPDDR5 dual-channel RAM', '512GB PCIe NVMe SSD', '13.4" FHD+ InfinityEdge anti-glare display'];
      case 'galaxy-s24-ultra':
        return ['Qualcomm Snapdragon 8 Gen 3 for Galaxy', '12GB LPDDR5X RAM with 256GB storage', '200MP + 50MP + 12MP + 10MP quad camera setup', '6.8" Dynamic AMOLED 2X 120Hz display', 'Embedded S Pen stylus included'];
      case 'iphone-15-pro':
        return ['Apple A17 Pro chip with 6-core GPU', 'Premium Aerospace-grade titanium chassis', 'Pro camera system with 3x optical zoom', '6.1" Super Retina XDR Always-On display', 'USB-C supporting USB 3 speeds'];
      case 'oneplus-12':
        return ['Snapdragon 8 Gen 3 Mobile Platform', '16GB RAM + 512GB high-speed storage', '50MP Sony LYT-808 primary camera with OIS', '2K 120Hz ProXDR screen with Aqua Touch', '5400mAh battery with 100W SUPERVOOC charging'];
      case 'sony-alpha-a7':
        return ['33MP Full-Frame Exmor R Back-Illuminated CMOS', 'Advanced BIONZ XR Image Processing engine', '4K 60p video recording in 10-bit 4:2:2', '759-Point Fast Hybrid autofocus system', '5-axis SteadyShot inside image stabilization'];
      case 'canon-eos-r8':
        return ['24.2 Megapixel Full-Frame CMOS sensor', 'DIGIC X Image Processor supporting high ISO', '4K uncropped video up to 60 fps', 'Dual Pixel CMOS AF II with subject detection', 'Super lightweight and compact camera body'];
      case 'nikon-z6-ii':
        return ['Dual EXPEED 6 Image Processors', '24.5 Megapixel BSI CMOS sensor', '4K UHD 60p high quality video capture', 'Dual memory card slots (CFexpress/XQD + SD)', '5-axis in-body vibration reduction system'];
      default:
        return ['Premium high-end hardware', 'Fully certified and guaranteed product', 'Industry-leading performance'];
    }
  };

  const specs = getProductSpecs(product.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop overlay */}
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0d14]/60 backdrop-blur-sm transition-opacity" 
          aria-hidden="true" 
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full border border-[#eef1f6] animate-scale-in">
          
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-[#f1f3f7] hover:bg-[#e2e8f0] text-[#555a64] hover:text-[#0a0d14] rounded-full transition-all duration-200 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              
              {/* Product Image Section */}
              <div className="flex flex-col items-center justify-center bg-[#f8fafc] rounded-2xl p-8 relative min-h-[300px]">
                {product.isNew && (
                  <span className="absolute top-4 left-4 bg-[#5848ff] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    NEW ARRIVAL
                  </span>
                )}
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="max-h-[250px] w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Product Details Section */}
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#5848ff] uppercase tracking-widest block mb-2">
                    {product.category}
                  </span>
                  
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0a0d14] tracking-tight mb-2">
                    {product.name}
                  </h2>

                  <div className="font-display text-xl font-bold text-[#0a0d14] mb-4">
                    ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>

                  <p className="text-sm text-[#555a64] leading-relaxed mb-6">
                    {product.description}
                  </p>

                  {/* Specifications */}
                  <div className="mb-6">
                    <h4 className="text-xs font-bold text-[#0a0d14] uppercase tracking-wider mb-3">
                      Key Specifications:
                    </h4>
                    <ul className="space-y-2">
                      {specs.map((spec, i) => (
                        <li key={i} className="text-xs text-[#555a64] flex items-start gap-2">
                          <span className="text-[#5848ff] font-bold mt-0.5">•</span>
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Interactive purchasing area */}
                <div className="pt-6 border-t border-[#f1f3f7]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Quantity Selector */}
                    <div className="flex items-center space-x-2 bg-[#f1f3f7] rounded-full p-1.5 w-max">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="p-2 text-[#555a64] hover:text-[#0a0d14] disabled:opacity-40 transition-colors rounded-full"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-display font-semibold text-sm w-8 text-center text-[#0a0d14] select-none">
                        {quantity}
                      </span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="p-2 text-[#555a64] hover:text-[#0a0d14] transition-colors rounded-full"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => {
                        onAddToCart(product, quantity);
                        onClose();
                      }}
                      className="flex-1 bg-[#5848ff] hover:bg-[#4737eb] text-white font-semibold py-3.5 px-6 rounded-full flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 transition-all duration-200"
                    >
                      <ShoppingBag className="w-4.5 h-4.5" />
                      <span>Add to Bag</span>
                    </button>
                  </div>

                  {/* Extra badging & perks */}
                  <div className="grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-[#f1f3f7] text-[10px] text-[#8e95a5] font-medium text-center">
                    <div className="flex flex-col items-center gap-1">
                      <Truck className="w-4 h-4 text-[#5848ff]" />
                      <span>Free Delivery</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-[#5848ff]" />
                      <span>1 Year Warranty</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <RefreshCcw className="w-4 h-4 text-[#5848ff]" />
                      <span>7 Day Returns</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
