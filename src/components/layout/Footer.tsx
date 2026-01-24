export function Footer() {
  return (
    <footer className="bg-card border-t mt-16">
      <div className="container mx-auto px-4 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} StitchedWarmth. All rights reserved.</p>
        <p className="text-sm mt-1">Handcrafted with love.</p>
      </div>
    </footer>
  );
}
