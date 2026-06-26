import React from 'react';
import { X, BookOpen, Flame, Sparkles } from 'lucide-react';
import { playClick } from '../utils/audio';

interface LegendModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LegendModal({ isOpen, onClose }: LegendModalProps) {
  if (!isOpen) return null;

  const handleClose = () => {
    playClick();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
      {/* Background neon elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div 
        id="legend-modal-container"
        className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl max-h-[85vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-red-500 animate-pulse" />
            <h2 className="text-2xl font-bold text-red-500 font-sans tracking-wide">
              ตำนานผีตาโขน อ.ด่านซ้าย
            </h2>
          </div>
          <button
            id="close-legend-btn"
            onClick={handleClose}
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-zinc-300 font-sans text-sm md:text-base leading-relaxed">
          {/* Main Lore */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-yellow-500 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              จุดเริ่มต้นของการผจญภัย
            </h3>
            <p>
              งานประเพณี <span className="text-red-400 font-medium">"ผีตาโขน"</span> เป็นงานเทศกาลประเพณีดั้งเดิมที่มีชื่อเสียงที่สุดของอำเภอด่านซ้าย จังหวัดเลย ประเทศไทย ซึ่งสืบเนื่องมาจากประเพณีบุญหลวง (บุญพระเวสและบุญบั้งไฟ)
            </p>
            <p>
              ตามตำนานเล่าว่า เมื่อครั้งที่พระเวสสันดรและนางมัทรีจะเดินทางออกจากป่ากลับคืนสู่พระนคร บรรดาสิงสาราสัตว์รวมถึง <span className="text-yellow-400 font-medium">"ภูตผีปีศาจ"</span> ที่อาศัยอยู่ ณ ป่าด่านซ้าย ต่างพากันรักอาลัย จึงได้พร้อมใจกันละทิ้งผืนป่า ออกมาแต่งกายร่ายรำ ส่งเสด็จด้วยความสนุกสนานรื่นเริง กลายเป็นประเพณีที่สืบทอดกันมา
            </p>
          </div>

          {/* Mask & Costume Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80 space-y-2">
              <h4 className="font-semibold text-red-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                หัวโขนผีตาโขน
              </h4>
              <p className="text-xs text-zinc-400">
                ทำขึ้นอย่างพิถีพิถันจาก <span className="text-white">"หวดนึ่งข้าวเหนียว"</span> พับงอเข้ากัน ส่วนใบหน้าทำจาก <span className="text-white">"โคนก้านมะพร้าว"</span> นำมาสลักจมูกโค้งยาวแหลม คล้ายพญาอนันตนาคราช ตกแต่งระบายสีสันลวดลายพื้นบ้านที่ดุดัน สวยงามปนน่ากลัว
              </p>
            </div>

            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80 space-y-2">
              <h4 className="font-semibold text-yellow-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                เครื่องแต่งกาย & หมากกะแหล่ง
              </h4>
              <p className="text-xs text-zinc-400">
                ผู้เล่นจะแต่งชุดที่ทำจากเศษผ้าหลากสีสันเย็บต่อกัน แขวนเครื่องดนตรีเช่น <span className="text-white">"หมากกะแหล่ง"</span> (กระดิ่งไม้ผูกเอว) หรือกระดิ่งโลหะ เพื่อให้เกิดเสียงดังกริ๊งๆ ระหว่างก้าวเดินและร่ายรำ ขับไล่สิ่งอัปมงคล
              </p>
            </div>
          </div>

          {/* Guide for Game */}
          <div className="border-t border-zinc-800 pt-4 space-y-3">
            <h3 className="text-lg font-semibold text-red-500">
              ภารกิจใน "Dan Sai Adventure"
            </h3>
            <p className="text-zinc-400">
              รับบทเป็นนักผจญภัยหนุ่มน้อยผู้สวมหน้ากากผีตาโขน ออกตะลุยผ่านหมู่บ้านด่านซ้ายยามราตรี หลบหลีกสิ่งกีดขวางและปีศาจป่าเพื่อสะสม <span className="text-yellow-400 font-medium">"หมากกะแหล่งทองคำ"</span> และ <span className="text-red-400 font-medium">"เครื่องรางนำโชค"</span> เพื่อนำพาความร่มเย็นเป็นสุขมาสู่ชุมชนด่านซ้าย!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex justify-end">
          <button
            id="close-legend-footer-btn"
            onClick={handleClose}
            className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition duration-200"
          >
            รับทราบเรื่องราว
          </button>
        </div>
      </div>
    </div>
  );
}
