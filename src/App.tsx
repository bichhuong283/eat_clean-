/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Utensils, 
  Search, 
  TrendingUp, 
  Bell, 
  Plus, 
  Droplet, 
  Sun, 
  Coffee,
  Barcode,
  Flame,
  UtensilsCrossed,
  X,
  PlusCircle,
  Moon,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FOODS } from './data/foods';
import { Food, LogEntry, MealType } from './types';

// --- Constants ---
const MEAL_TIMES: { id: MealType; label: string; icon: any }[] = [
  { id: 'breakfast', label: 'Bữa sáng', icon: Sun },
  { id: 'lunch', label: 'Bữa trưa', icon: UtensilsCrossed },
  { id: 'dinner', label: 'Bữa tối', icon: Utensils },
  { id: 'snack', label: 'Bữa phụ', icon: Coffee },
];

const TARGETS = {
  calories: 2400,
  protein: 150,
  carbs: 250,
  fat: 65,
  water: 2000 // ml
};

type Screen = 'dashboard' | 'meals' | 'explore' | 'profile';

// --- Global UI Components ---

const ProgressCircle = ({ percentage, color, label, value, subLabel }: { 
  percentage: number, 
  color: string, 
  label: string, 
  value: string, 
  subLabel: string 
}) => {
  const radius = 15.9155;
  const dashArray = `${percentage}, 100`;
  
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm flex flex-col items-center justify-center border border-outline-variant/10">
      <h3 className="text-[10px] font-bold uppercase tracking-tight text-on-surface-variant/60 mb-2">{label}</h3>
      <div className="w-16 h-16 mb-2 relative">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <circle 
            className="text-surface-container-high" 
            stroke="currentColor" 
            strokeWidth="3.5" 
            fill="transparent" 
            r={radius} 
            cx="18" 
            cy="18" 
          />
          <motion.circle 
            initial={{ strokeDasharray: "0, 100" }}
            animate={{ strokeDasharray: dashArray }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{ color }}
            stroke="currentColor" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            fill="transparent" 
            r={radius} 
            cx="18" 
            cy="18" 
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black">
          {value}
        </div>
      </div>
      <span className="text-[10px] font-semibold text-on-surface-variant/40">{subLabel}</span>
    </div>
  );
};

const Header = ({ title }: { title: string }) => (
  <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-outline-variant/30 px-4 py-3">
    <div className="flex justify-between items-center max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold text-sm">
          N
        </div>
        <h1 className="text-xl font-bold text-primary tracking-tight">{title}</h1>
      </div>
      <button className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors relative">
        <Bell size={20} />
        <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
      </button>
    </div>
  </header>
);

const BottomNav = ({ active, setScreen }: { active: Screen, setScreen: (s: Screen) => void }) => (
  <nav className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-xl border-t border-outline-variant/30 px-6 py-3 pb-8 z-50 rounded-t-3xl shadow-2xl">
    <div className="flex justify-around items-center max-w-2xl mx-auto">
      <button 
        onClick={() => setScreen('dashboard')}
        className={`flex flex-col items-center gap-1 transition-all ${active === 'dashboard' ? 'text-primary scale-110' : 'text-on-surface-variant'}`}
      >
        <LayoutDashboard size={20} fill={active === 'dashboard' ? 'currentColor' : 'none'} strokeWidth={active === 'dashboard' ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Trang chủ</span>
      </button>
      <button 
        onClick={() => setScreen('meals')}
        className={`flex flex-col items-center gap-1 transition-all ${active === 'meals' ? 'text-primary scale-110' : 'text-on-surface-variant'}`}
      >
        <Utensils size={20} fill={active === 'meals' ? 'currentColor' : 'none'} strokeWidth={active === 'meals' ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Nhật ký</span>
      </button>
      <button 
        onClick={() => setScreen('explore')}
        className={`flex flex-col items-center gap-1 p-2 rounded-full transition-all ${active === 'explore' ? 'bg-secondary-container text-on-secondary-container scale-110 shadow-lg' : 'text-on-surface-variant'}`}
      >
        <Search size={24} strokeWidth={active === 'explore' ? 3 : 2} />
        <span className="text-[10px] font-black mt-1">Khám phá</span>
      </button>
      <button 
        onClick={() => setScreen('profile')}
        className={`flex flex-col items-center gap-1 transition-all ${active === 'profile' ? 'text-primary scale-110' : 'text-on-surface-variant'}`}
      >
        <TrendingUp size={20} strokeWidth={active === 'profile' ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Xu hướng</span>
      </button>
    </div>
  </nav>
);

// --- Modals ---
const FoodDetailsModal = ({ food, onClose, onAdd }: { food: Food, onClose: () => void, onAdd: (meal: MealType, amount: number) => void }) => {
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [amount, setAmount] = useState(1);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-surface max-w-md w-full rounded-t-[2.5rem] sm:rounded-3xl p-8 shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-outline-variant/30 rounded-full mx-auto mb-8 sm:hidden" />
        
        <div className="flex justify-between items-start mb-8">
          <div>
            <span className="text-[10px] font-black uppercase text-primary tracking-widest bg-primary/10 px-2 py-0.5 rounded-full">{food.category}</span>
            <h2 className="text-3xl font-bold text-on-surface mt-2">{food.name}</h2>
            <p className="text-on-surface-variant font-medium text-sm mt-1">{food.calories} calo mỗi {food.unit}</p>
          </div>
          <button onClick={onClose} className="p-2.5 bg-surface-container-high rounded-full hover:scale-110 transition-transform"><X size={20}/></button>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="text-center p-3 bg-white rounded-2xl border border-outline-variant/10">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase">Calo</p>
            <p className="text-sm font-black text-primary">{Math.round(food.calories * amount)}</p>
          </div>
          <div className="text-center p-3 bg-white rounded-2xl border border-outline-variant/10">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase">Pro</p>
            <p className="text-sm font-black text-secondary">{Math.round(food.protein * amount)}g</p>
          </div>
          <div className="text-center p-3 bg-white rounded-2xl border border-outline-variant/10">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase">Carb</p>
            <p className="text-sm font-black text-orange-500">{Math.round(food.carbs * amount)}g</p>
          </div>
          <div className="text-center p-3 bg-white rounded-2xl border border-outline-variant/10">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase">Fat</p>
            <p className="text-sm font-black text-tertiary">{Math.round(food.fat * amount)}g</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black uppercase text-on-surface-variant/60 mb-3 block pl-1">Chọn bữa ăn</label>
            <div className="grid grid-cols-4 gap-2">
              {MEAL_TIMES.map(meal => (
                <button 
                  key={meal.id}
                  onClick={() => setSelectedMeal(meal.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${selectedMeal === meal.id ? 'border-primary bg-primary/5 text-primary scale-105' : 'border-outline-variant/20 text-on-surface-variant grayscale opacity-60'}`}
                >
                  <meal.icon size={20} strokeWidth={selectedMeal === meal.id ? 2.5 : 2} />
                  <span className="text-[10px] font-bold">{meal.label.split(' ')[1]}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3 px-1">
               <label className="text-[10px] font-black uppercase text-on-surface-variant/60 block">Số lượng ({food.unit})</label>
               <span className="text-xl font-black text-primary">{amount}</span>
            </div>
            <div className="flex items-center gap-4 bg-surface-container-low p-2 rounded-2xl">
              <button 
                onClick={() => setAmount(Math.max(0.5, amount - 0.5))}
                className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-2xl font-black hover:bg-surface-container transition-colors disabled:opacity-30"
                disabled={amount <= 0.5}
              >-</button>
              <div className="flex-1 h-2 bg-outline-variant/20 rounded-full relative overflow-hidden">
                <motion.div 
                   className="absolute top-0 left-0 h-full bg-primary"
                   animate={{ width: `${(amount / 5) * 100}%` }}
                />
              </div>
              <button 
                onClick={() => setAmount(amount + 0.5)}
                className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-2xl font-black hover:bg-surface-container transition-colors"
              >+</button>
            </div>
          </div>

          <button 
            onClick={() => onAdd(selectedMeal, amount)}
            className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            <PlusCircle size={24} />
            Thêm Ngay
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem('eatclean_logs');
    return saved ? JSON.parse(saved) : [];
  });
  const [water, setWater] = useState<number>(() => {
    const saved = localStorage.getItem('eatclean_water');
    return saved ? JSON.parse(saved) : 1200;
  });
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');

  useEffect(() => {
    localStorage.setItem('eatclean_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('eatclean_water', JSON.stringify(water));
  }, [water]);

  const totals = useMemo(() => {
    return logs.reduce((acc, log) => {
      const food = FOODS.find(f => f.id === log.foodId);
      if (food) {
        acc.calories += food.calories * log.amount;
        acc.protein += food.protein * log.amount;
        acc.carbs += food.carbs * log.amount;
        acc.fat += food.fat * log.amount;
      }
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [logs]);

  const handleAddLog = (mealType: MealType, amount: number) => {
    if (!selectedFood) return;
    const newEntry: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      foodId: selectedFood.id,
      mealType,
      timestamp: Date.now(),
      amount
    };
    setLogs(prev => [...prev, newEntry]);
    setSelectedFood(null);
    setScreen('dashboard');
  };

  const removeLog = (id: string) => {
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  const filteredFoods = useMemo(() => {
    let list = FOODS;
    if (activeCategory !== 'Tất cả') {
      const catMap: Record<string, string> = {
        'Nước uống': 'drink',
        'Trái cây': 'fruit',
        'Calo thấp': 'vegetable'
      };
      const cat = catMap[activeCategory];
      if (cat) list = list.filter(f => f.category === cat);
      if (activeCategory === 'Giàu Protein') list = list.filter(f => f.protein > 20);
    }
    if (searchQuery) {
      list = list.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return list;
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-surface font-sans selection:bg-primary/20 bg-gray-50">
      <Header title="Eat Clean VN" />
      
      <main className="max-w-2xl mx-auto px-4 pt-16">
        <AnimatePresence mode="wait">
          {screen === 'dashboard' && (
            <motion.div 
               key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8 mt-4"
            >
              <div className="flex justify-between items-end">
                <div className="flex flex-col">
                  <span className="text-on-surface-variant font-bold text-[10px] uppercase tracking-[0.2em] opacity-40">Lịch trình hôm nay</span>
                  <h2 className="text-4xl font-black text-on-surface tracking-tighter">Tổng quan</h2>
                </div>
                <div className="text-right">
                   <span className="text-sm font-black text-primary">24 TH10</span>
                   <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Thứ Tư</p>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-primary/5 border border-outline-variant/10 flex flex-col items-center">
                <div className="relative w-52 h-52 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90 pointer-events-none" viewBox="0 0 36 36">
                    <circle className="text-surface-container" stroke="currentColor" strokeWidth="3" fill="transparent" r="15.9155" cx="18" cy="18" />
                    <motion.circle 
                      initial={{ strokeDasharray: "0, 100" }}
                      animate={{ strokeDasharray: `${Math.min(100, (totals.calories / TARGETS.calories) * 100)}, 100` }}
                      transition={{ duration: 1.2, ease: 'circOut' }}
                      className="text-primary" 
                      stroke="currentColor" 
                      strokeWidth="3.2" 
                      strokeLinecap="round" 
                      fill="transparent" 
                      r="15.9155" 
                      cx="18" 
                      cy="18" 
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-5xl font-black tracking-tighter">{Math.max(0, Math.round(TARGETS.calories - totals.calories)).toLocaleString()}</span>
                    <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest mt-1">Calo còn lại</span>
                  </div>
                </div>
                <div className="w-full grid grid-cols-2 mt-10 pt-6 border-t border-outline-variant/20">
                  <div className="text-center">
                    <span className="text-[10px] uppercase text-on-surface-variant/40 font-black tracking-widest">Mục tiêu</span>
                    <p className="text-xl font-black">{TARGETS.calories.toLocaleString()}</p>
                  </div>
                  <div className="text-center border-l border-outline-variant/20">
                    <span className="text-[10px] uppercase text-on-surface-variant/40 font-black tracking-widest">Ghi nhận</span>
                    <p className="text-xl font-black text-primary">{Math.round(totals.calories).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <ProgressCircle percentage={Math.min(100, (totals.carbs / TARGETS.carbs) * 100)} color="#fed01b" label="Carbs" value={`${Math.round(totals.carbs)}g`} subLabel={`/ ${TARGETS.carbs}g`} />
                <ProgressCircle percentage={Math.min(100, (totals.protein / TARGETS.protein) * 100)} color="#004ac6" label="Protein" value={`${Math.round(totals.protein)}g`} subLabel={`/ ${TARGETS.protein}g`} />
                <ProgressCircle percentage={Math.min(100, (totals.fat / TARGETS.fat) * 100)} color="#006058" label="Chất béo" value={`${Math.round(totals.fat)}g`} subLabel={`/ ${TARGETS.fat}g`} />
              </div>

              <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-outline-variant/10">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-black text-lg">Nước uống</h3>
                  <span className="text-xs font-black text-primary bg-primary/5 px-4 py-2 rounded-full">{(water/1000).toFixed(1)}L / {TARGETS.water/1000}L</span>
                </div>
                <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
                  {Array.from({ length: Math.floor(water/250) }).map((_, i) => (
                     <div key={i} className="w-12 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border-2 border-primary/10 shrink-0">
                       <Droplet size={22} fill="currentColor" />
                     </div>
                  ))}
                  <button onClick={() => setWater(prev => Math.min(4000, prev + 250))} className="w-12 h-16 bg-surface-container-low rounded-2xl flex items-center justify-center text-on-surface border-2 border-dashed border-outline-variant/40 shrink-0 hover:bg-surface-container transition-all">
                    <Plus size={28} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {screen === 'meals' && (
            <motion.div key="meals" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6 mt-4 pb-20">
              <h2 className="text-4xl font-black tracking-tighter">Nhật ký</h2>
              {MEAL_TIMES.map(meal => {
                const mealLogs = logs.filter(l => l.mealType === meal.id);
                const mealTotal = mealLogs.reduce((acc, l) => {
                  const f = FOODS.find(food => food.id === l.foodId);
                  return acc + (f ? f.calories * l.amount : 0);
                }, 0);

                return (
                  <div key={meal.id} className="bg-white rounded-[2rem] border border-outline-variant/10 shadow-sm overflow-hidden">
                    <div className="p-6 flex justify-between items-center bg-surface-container-low/30">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary">
                          <meal.icon size={20} strokeWidth={2.5} />
                        </div>
                        <h3 className="font-black text-lg">{meal.label}</h3>
                      </div>
                      <span className="text-sm font-black text-primary">{Math.round(mealTotal)} calo</span>
                    </div>
                    <div className="p-6 space-y-4">
                      {mealLogs.length > 0 ? (
                        mealLogs.map(log => {
                          const food = FOODS.find(f => f.id === log.foodId);
                          if (!food) return null;
                          return (
                            <div key={log.id} className="flex justify-between items-center">
                              <div className="flex flex-col">
                                <p className="text-sm font-black">{food.name}</p>
                                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60">
                                  {log.amount} {food.unit} • {Math.round(food.calories * log.amount)} calo
                                </p>
                              </div>
                              <button onClick={() => removeLog(log.id)} className="p-2 text-on-surface-variant/40 hover:text-error hover:bg-error/5 rounded-full transition-all">
                                <Trash2 size={16}/>
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-xs text-on-surface-variant/40 font-bold uppercase tracking-widest text-center py-2">Chưa ghi nhận</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {screen === 'explore' && (
            <motion.div key="explore" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8 pb-20 mt-4">
               <div className="sticky top-[64px] z-40 bg-gray-50/95 backdrop-blur-xl pt-2 pb-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <Search size={20} className="text-on-surface-variant" />
                  </div>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm 100+ món ăn..."
                    className="w-full pl-14 pr-14 py-5 bg-white rounded-3xl border-none focus:ring-4 focus:ring-primary/10 shadow-xl shadow-primary/5 font-bold text-on-surface placeholder-on-surface-variant/40 outline-none transition-all"
                  />
                  <button className="absolute inset-y-0 right-0 pr-5 flex items-center text-primary">
                    <Barcode size={24} />
                  </button>
                </div>

                <div className="flex gap-2.5 overflow-x-auto hide-scrollbar mt-6 pb-2">
                  {['Tất cả', 'Calo thấp', 'Giàu Protein', 'Nước uống', 'Trái cây'].map((cat) => (
                    <button 
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`whitespace-nowrap px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-primary text-on-primary shadow-xl shadow-primary/20 scale-105' : 'bg-white text-on-surface-variant border border-outline-variant/30 hover:border-primary/40'}`}
                    >
                      {cat === 'Calo thấp' && <Flame size={12} className="inline mr-1.5 mb-0.5" />}
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-black text-on-surface px-1">{searchQuery ? `Kết quả (${filteredFoods.length})` : 'Gợi ý phổ biến nội địa'}</h2>
                <div className="grid grid-cols-1 gap-3">
                  {filteredFoods.map((food) => (
                    <div key={food.id} onClick={() => setSelectedFood(food)} className="bg-white rounded-[1.75rem] p-5 flex items-center justify-between shadow-sm border border-outline-variant/10 hover:border-primary/40 transition-all group cursor-pointer">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center text-on-surface-variant/30 group-hover:bg-primary/5 group-hover:text-primary">
                          {food.category === 'drink' ? <Coffee size={28} /> : <Utensils size={28} />}
                        </div>
                        <div>
                          <p className="font-black text-on-surface text-lg leading-tight">{food.name}</p>
                          <p className="text-xs font-bold text-on-surface-variant opacity-40 uppercase tracking-widest mt-1">{food.calories} calo • {food.unit}</p>
                        </div>
                      </div>
                      <button className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                        <Plus size={22} strokeWidth={3} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {screen === 'profile' && (
             <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8 mt-4 pb-20">
               <h2 className="text-4xl font-black tracking-tighter">Xu hướng</h2>
               <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-primary/5 border border-outline-variant/10">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h3 className="text-lg font-black italic text-primary">Biểu đồ tuần</h3>
                    <p className="text-xs text-on-surface-variant font-bold uppercase opacity-40">Mục tiêu trung bình: 2.1k calo</p>
                  </div>
                  <div className="bg-secondary-container/20 text-secondary-container px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 shadow-sm">
                    <TrendingDown size={16} /> -5% Calo
                  </div>
                </div>
                <div className="h-44 relative mt-4">
                  <div className="absolute left-0 h-full flex flex-col justify-between text-[10px] text-on-surface-variant font-black py-1 uppercase opacity-40">
                    <span>2.5k</span><span>2.0k</span><span>1.5k</span><span>1.0k</span>
                  </div>
                  <div className="absolute left-10 right-0 h-full border-l-2 border-b-2 border-outline-variant/20 flex items-end">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <motion.path 
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5 }}
                        d="M0,40 L16,60 L32,30 L48,50 L64,20 L80,45 L100,35" 
                        fill="none" 
                        stroke="#004ac6" 
                        strokeWidth="4" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                      />
                      {[0, 16, 32, 48, 64, 80, 100].map((x, i) => (
                        <circle key={i} cx={x} cy={[40, 60, 30, 50, 20, 45, 35][i]} r="3" fill="#004ac6" />
                      ))}
                    </svg>
                  </div>
                  <div className="absolute left-10 right-0 -bottom-8 flex justify-between text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest">
                    <span>Hai</span><span>Ba</span><span>Tư</span><span>Năm</span><span>Sáu</span><span>Bảy</span><span>CN</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-[2rem] border border-outline-variant/10 shadow-sm">
                   <p className="text-[10px] font-black uppercase text-on-surface-variant/40 mb-2">Thói quen nước</p>
                   <h4 className="text-2xl font-black text-primary">Trung bình</h4>
                   <p className="text-lg font-black mt-1">2.1L / ngày</p>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-outline-variant/10 shadow-sm">
                   <p className="text-[10px] font-black uppercase text-on-surface-variant/40 mb-2">Eat Clean Rank</p>
                   <h4 className="text-2xl font-black text-secondary">A+ Rank</h4>
                   <p className="text-lg font-black mt-1">4.8 / 5.0</p>
                </div>
              </div>
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      {screen === 'dashboard' && (
        <motion.button onClick={() => setScreen('explore')} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} className="fixed bottom-28 right-6 w-16 h-16 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center z-40">
          <Plus size={36} strokeWidth={3} />
        </motion.button>
      )}

      <BottomNav active={screen} setScreen={setScreen} />

      <AnimatePresence>
        {selectedFood && (
          <FoodDetailsModal food={selectedFood} onClose={() => setSelectedFood(null)} onAdd={handleAddLog} />
        )}
      </AnimatePresence>
    </div>
  );
}
