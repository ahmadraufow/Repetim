import Header from '../components/Header';
import Footer from '../components/Footer';

export default function SubjectsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Header />
      <main className="pt-40 pb-20 container mx-auto px-4 text-center">
        <div className="bg-card border border-border rounded-[2.25rem] px-8 py-12 shadow-sm">
          <h1 className="text-5xl sm:text-6xl font-black text-foreground mb-8">Browse Subjects</h1>
          <p className="text-xl text-muted max-w-2xl mx-auto">
          Explore all the subjects our experts can help you with. From math to music, we've got you covered.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
