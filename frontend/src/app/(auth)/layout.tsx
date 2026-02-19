export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-950 to-zinc-900 text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
        {children}
      </div>
    </div>
  );
}
