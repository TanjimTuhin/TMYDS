import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const QUOTES = [
    "Some messages take light-years to arrive.",
    "Not all words need to be heard.",
    "The universe keeps what you release.",
    "Silence is also a message.",
    "Your echo will outlast the stars."
];

interface LoadingScreenProps {
    onComplete: () => void;
}

export const LoadingScreen = ({ onComplete }: LoadingScreenProps) => {
    const [quote, setQuote] = useState("");

    useEffect(() => {
        // Pick random quote
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);

        // Simulate loading time (3 seconds as requested)
        const timer = setTimeout(() => {
            onComplete();
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black text-white pointer-events-none"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.5, ease: "easeInOut" } }}
        >
            <motion.p
                className="text-lg md:text-xl font-light tracking-widest text-center px-4 font-serif opacity-80"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.5 }}
            >
                "{quote}"
            </motion.p>
        </motion.div>
    );
};
