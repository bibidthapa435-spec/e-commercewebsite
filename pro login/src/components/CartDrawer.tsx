import { CartItem } from '../types';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const delivery = subtotal > 1500 ? 0 : (subtotal === 0 ? 0 : 20);
  const total = subtotal + delivery;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        
        {/* Backdrop overlay with fade */}
        <div 
          onClick={onClose}
          className="absolute inset-0 bg-[#0a0d14]/60 backdrop-blur-sm transition-opacity" 
          aria-hidden="true" 
        />

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          
          {/* Panel drawer slide-in */}
          <div className="pointer-events-auto w-screen max-w-md transform transition-all duration-300 ease-in-out border-l border-[#eef1f6] bg-white shadow-2xl flex flex-col justify-between h-full animate-slide-in">
            
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#f1f3f7] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <ShoppingBag className="w-5 h-5 text-[#5848ff]" />
                <h2 className="font-display text-lg font-bold text-[#0a0d14]" id="slide-over-title">
                  Shopping Bag
                </h2>
                <span className="bg-[#5848ff]/10 text-[#5848ff] text-xs font-bold px-2 py-0.5 rounded-full">
                  {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 bg-[#f1f3f7] hover:bg-[#e2e8f0] text-[#555a64] hover:text-[#0a0d14] rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body (Items List) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <div className="p-5 bg-[#f1f3f7] rounded-full text-[#8e95a5] mb-4">
                    <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
                  </div>
                  <h3 className="font-display font-bold text-[#0a0d14] mb-1">Your bag is empty</h3>
                  <p className="text-xs text-[#8e95a5] max-w-xs leading-relaxed">
                    Looks like you haven't added any products to your cart yet. Let's find some gadgets!
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 text-xs font-semibold text-white bg-[#5848ff] hover:bg-[#4737eb] px-5 py-2.5 rounded-full transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div 
                    key={item.product.id} 
                    className="flex items-center space-x-4 pb-4 border-b border-[#f8fafc] group"
                  >
                    {/* Item Image */}
                    <div className="w-20 h-20 bg-[#f8fafc] rounded-xl flex items-center justify-center p-2 flex-shrink-0 relative">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="font-display text-sm font-semibold text-[#0a0d14] truncate pr-2">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-[#8e95a5] hover:text-red-500 p-1 rounded-md transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <p className="text-[10px] text-[#8e95a5] uppercase font-bold tracking-wider mb-2">
                        {item.product.category}
                      </p>

                      <div className="flex items-center justify-between">
                        {/* Quantity controls */}
                        <div className="flex items-center space-x-1.5 bg-[#f1f3f7] rounded-full p-1">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 text-[#555a64] hover:text-[#0a0d14] transition-colors rounded-full"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-semibold w-6 text-center text-[#0a0d14]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 text-[#555a64] hover:text-[#0a0d14] transition-colors rounded-full"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {/* Final item price */}
                        <span className="font-display text-sm font-bold text-[#0a0d14]">
                          ${(item.product.price * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer (Pricing & Checkout) */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-[#f1f3f7] bg-[#fdfefe] space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-[#555a64]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#0a0d14]">
                      ${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#555a64]">
                    <span>Delivery</span>
                    <span className="font-medium text-[#0a0d14]">
                      {delivery === 0 ? 'FREE' : `$${delivery.toFixed(2)}`}
                    </span>
                  </div>
                  {delivery > 0 && (
                    <p className="text-[10px] text-indigo-500 font-medium">
                      Add ${(1500 - subtotal).toFixed(2)} more for free delivery!
                    </p>
                  )}
                  <div className="h-px bg-[#f1f3f7] my-3" />
                  <div className="flex justify-between text-sm font-bold text-[#0a0d14]">
                    <span>Total Amount</span>
                    <span className="font-display text-base font-bold text-[#5848ff]">
                      ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <button
                  onClick={onCheckout}
                  className="w-full bg-[#5848ff] hover:bg-[#4737eb] text-white font-semibold py-4 px-6 rounded-full flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 transition-all duration-200 group"
                >
                  <span>Pay with eSewa</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
