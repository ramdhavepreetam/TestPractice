import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Pencil, X } from 'lucide-react';

interface ScratchpadProps {
    onClose: () => void;
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ onClose }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#000000');

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Fit to window
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3;
        }

        const handleResize = () => {
            // Basic resize handling - clears canvas unfortunately
            // In prod, save image data and restore
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        draw(e);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) ctx.beginPath(); // Reset path
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

        ctx.strokeStyle = color;
        ctx.lineTo(clientX, clientY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(clientX, clientY);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-white/10 backdrop-blur-[1px]">
            {/* Toolbar */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white shadow-xl rounded-full px-6 py-3 flex items-center gap-4 border border-slate-200">
                <button onClick={() => setColor('#000000')} className="p-2 hover:bg-slate-100 rounded-lg">
                    <Pencil className="w-5 h-5 text-black" />
                </button>
                <button onClick={() => setColor('#ef4444')} className="p-2 hover:bg-slate-100 rounded-lg">
                    <Pencil className="w-5 h-5 text-red-500" />
                </button>
                <div className="h-6 w-px bg-slate-200" />
                <button onClick={clearCanvas} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
                    <Eraser className="w-5 h-5" />
                </button>
                <button onClick={onClose} className="p-2 hover:bg-red-50 text-red-600 rounded-lg">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <canvas
                ref={canvasRef}
                className="w-full h-full cursor-crosshair touch-none"
                onMouseDown={startDrawing}
                onMouseUp={stopDrawing}
                onMouseMove={draw}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
            />
        </div>
    );
};
