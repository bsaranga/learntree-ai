'use client'

import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";

export default function MotionClient() {
    const [isVisible, setIsVisible] = useState(true);
    console.log('We\'re here in the browser...');
    return <>
        {/* Full Container */}
        <div className="p-4 w-full h-full">
            {/* Inner box */}
            <div className="border border-slate-200 w-full h-full">
                <button className="bg-green-300 p-2" onClick={() => setIsVisible(!isVisible)}>Show/Hide</button>
                <AnimatePresence>
                    {
                        isVisible &&
                        <motion.div 
                            className="bg-lime-400 w-fit p-2 rounded-sm"
                            initial={{ opacity: 0, x: "0%" }}
                            animate={{ opacity: 1, x: "50%" }}
                            whileTap={{ scale: 0.5 }}
                            exit={{ opacity: 0, x: "0%" }}
                        >
                            Hello World
                        </motion.div>
                    }
                </AnimatePresence>
            </div>
        </div>
    </>
}