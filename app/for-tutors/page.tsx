import Header from '../components/Header';
import Footer from '../components/Footer';
import { Zap } from 'lucide-react';

export default function ForTutorsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Header />
      <main className="pt-40 pb-20 container mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 bg-card px-5 py-2 rounded-full border border-border mb-8 shadow-sm">
          <Zap className="w-4 h-4 text-primary fill-primary" />
          <span className="text-primary text-xs font-black uppercase tracking-widest">Share Your Skills</span>
        </div>
        <h1 className="text-5xl sm:text-6xl font-black text-foreground mb-8">Become a Tutor</h1>
        <p className="text-xl text-muted max-w-2xl mx-auto mb-12">
          Join The Ethereal. Set your own rates, choose your hours, and reach students globally.
        </p>
        <button className="bg-primary text-white font-black px-12 py-6 rounded-[2rem] text-xl shadow-2xl shadow-black/10 hover:brightness-110 transition-all">
          Apply Now
        </button>
      </main>
      <Footer />
    </div>
  );
}
