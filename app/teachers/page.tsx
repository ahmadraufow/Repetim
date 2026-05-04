'use client';

import Header from '../components/Header';
import Footer from '../components/Footer';
import TeacherGrid from '../components/TeacherGrid';

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Header />
      <main>
        {/* Aurora gradient background */}
        <div className="relative">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.15)_0%,_transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.30)_0%,_transparent_55%)]"
          />
          <TeacherGrid />
        </div>
      </main>
      <Footer />
    </div>
  );
}
